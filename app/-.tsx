import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, FlatList, Alert, ScrollView, StyleSheet, ActivityIndicator, Image } from 'react-native';
import { getFirestore, collection, getDocs, addDoc, query, where } from 'firebase/firestore';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons'; // Import for icons
import * as Notifications from 'expo-notifications'; // Import notifications
import { useRouter } from 'expo-router'; // Import Expo Router

// Configure notifications to show when the app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});


export default function IncidentReportsScreen() {
  const router = useRouter(); // Initialize the router
  const [incidents, setIncidents] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState(null); // Image state
  const [imageUploaded, setImageUploaded] = useState(false); // For image uploaded icon

  useEffect(() => {
    fetchIncidents(); // Fetch incidents on component mount
  }, [selectedCategory]);

  useEffect(() => {
    getLocation();
    requestNotificationPermission(); // Request permission for notifications
  }, []);

  const getLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission to access location was denied');
      return;
    }

    let location = await Location.getCurrentPositionAsync({});
    setLocation({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    });
  };

  const requestNotificationPermission = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission to send notifications was denied');
    }
  };

  const sendNotification = async (incidentTitle) => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Incident Report Added',
        body: `Incident "${incidentTitle}" has been successfully reported.`,
      },
      trigger: null, // Send the notification immediately
    });
  };

  const pickImageFromCamera = async () => {
    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.cancelled && result.assets && result.assets.length > 0) {
      setImage(result.assets[0].uri); // Set the image URI correctly
      setImageUploaded(true); // Mark the image as uploaded
    } else {
      console.log("Image picking was cancelled or failed");
    }
  };

  const pickImageFromLibrary = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.cancelled && result.assets && result.assets.length > 0) {
      setImage(result.assets[0].uri); // Set the image URI correctly
      setImageUploaded(true); // Mark the image as uploaded
    } else {
      console.log("Image picking was cancelled or failed");
    }
  };

  const fetchIncidents = async () => {
    setLoading(true); // Start loading
    const db = getFirestore();
    let q;
    if (selectedCategory === 'All') {
      q = collection(db, 'incidents');
    } else {
      q = query(collection(db, 'incidents'), where('category', '==', selectedCategory));
    }
    const querySnapshot = await getDocs(q);
    const incidentData = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setIncidents(incidentData);
    setLoading(false); // Stop loading
  };

  const handleAddIncident = async () => {
    if (!title || !description || !category || !location || !image) {
      Alert.alert('Error', 'Please fill in all fields, upload an image, and ensure location is available');
      return;
    }

    try {
      const db = getFirestore();
      await addDoc(collection(db, 'incidents'), {
        title,
        description,
        category,
        createdAt: new Date(),
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
        },
        image,
      });

      Alert.alert('Success', 'Incident added successfully');
      sendNotification(title); // Trigger a notification
      setTitle('');
      setDescription('');
      setCategory('');
      setImage(null); // Reset the image
      setImageUploaded(false); // Reset image upload state
      fetchIncidents(); // Refresh incidents
    } catch (error) {
      Alert.alert('Error', 'Could not add incident');
    }
  };

  const categories = ['All', 'Kidnapping', 'Murder', 'Fighting', 'Theft', 'Rape', 'Littering', 'Accident'];

  return (
    <ScrollView style={styles.container}>
      <View style={{ marginBottom: 20 }}>
        <Button title="Log Out" color="#deb887" onPress={() => router.replace('/signin')} />
      </View>

      {/* Add Incident Section */}
      <View style={styles.addIncidentSection}>
        <Text style={styles.sectionTitle}>Citizens Reporting Solution</Text>
        <TextInput
          placeholder="Incident Title"
          value={title}
          onChangeText={setTitle}
          style={styles.input}
        />
        <TextInput
          placeholder="Incident Description"
          value={description}
          onChangeText={setDescription}
          multiline
          style={[styles.input, { height: 100 }]}
        />
        <Picker
          selectedValue={category}
          onValueChange={(itemValue) => setCategory(itemValue)}
          style={styles.picker}
        >
          <Picker.Item label="Select Category" value="" />
          {categories.slice(1).map((cat) => (
            <Picker.Item key={cat} label={cat} value={cat} />
          ))}
        </Picker>

        {/* Image Upload Section with new button for picking image from library */}
        <View style={styles.imageUploadSection}>
          <Button title="Take Picture" color="#deb887" onPress={pickImageFromCamera} />
          <Button title="Select Image" color="#deb887" onPress={pickImageFromLibrary} style={styles.libraryButton} />
          {imageUploaded && (
            <Ionicons name="checkmark-circle" size={24} color="green" style={styles.imageIcon} />
          )}
        </View>
        {image && <Image source={{ uri: image }} style={styles.imagePreview} />}

        <Button title="Add Incident" color="#deb887" onPress={handleAddIncident} style={styles.addButton} />
      </View>

      {/* View Incidents Section */}
      <View style={styles.viewIncidentSection}>
        <Text style={styles.sectionTitle}>View Incidents</Text>

        <Picker
          selectedValue={selectedCategory}
          onValueChange={(itemValue) => setSelectedCategory(itemValue)}
          style={styles.picker}
        >
          {categories.map((cat) => (
            <Picker.Item key={cat} label={cat} value={cat} />
          ))}
        </Picker>

        {loading ? (
          <ActivityIndicator size="large" color="#0000ff" />
        ) : (
          <FlatList
            data={incidents}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.incidentCard}>
                <Text style={styles.incidentTitle}>Title: {item.title}</Text>
                <Text style={styles.incidentDescription}>Description: {item.description}</Text>
                <Text style={styles.incidentCategory}>Category: {item.category}</Text>
                <Text style={styles.incidentDate}>Date: {new Date(item.createdAt.seconds * 1000).toLocaleString()}</Text>
                <Text style={styles.incidentLocation}>
                  Location: {item.location.latitude}, {item.location.longitude}
                </Text>
                {item.image && <Image source={{ uri: item.image }} style={styles.image} />}
              </View>
            )}
          />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // ... other styles
  button: {
    backgroundColor: '#deb887',
  },
  
  container: {
    flex: 1,
    padding: 20,
    margin: 5,
    backgroundColor: '#f0f0f0',
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
    backgroundColor: '#fff',
  },
  picker: {
    marginBottom: 15,
    backgroundColor: '#fff',
    borderRadius: 5,
  },
  addIncidentSection: {
    marginBottom: 30,
    padding: 20,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  viewIncidentSection: {
    padding: 20,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 60,
  },
  incidentCard: {
    padding: 15,
    marginVertical: 10,
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
  },
  incidentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  incidentDescription: {
    fontSize: 16,
    marginVertical: 5,
  },
  incidentCategory: {
    fontStyle: 'italic',
    color: '#555',
  },
  incidentDate: {
    fontSize: 14,
    marginTop: 10,
  },
  incidentLocation: {
    fontSize: 14,
    color: '#777',
  },
  image: {
    width: '100%',
    height: 200,
    marginTop: 10,
  },
  imagePreview: {
    width: '100%',
    height: 150,
    marginTop: 10,
  },
  imageUploadSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  imageIcon: {
    marginLeft: 10,
  },
  addButton: {
    marginTop: 20, // Add margin to separate from previous button
  },
  // ...
  libraryButton: {
    margin:10 // Adjust spacing between the buttons
  },
  imageUploadSection: {
    flexDirection: 'column',
    marginBottom: 20,
   
  },
  imagePreview: {
    width: 100,
    height: 100,
    marginVertical: 10,
  },
  imageIcon: {
    marginLeft: 10,
  },
   sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 10,
  },
});
