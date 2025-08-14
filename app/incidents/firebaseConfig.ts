// firebaseConfig.ts
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyCQtlT_cmWxlOsCgb7KJELS4cXl_DBQPWU",
  authDomain: "citizensapp-a9bd9.firebaseapp.com",
  projectId: "citizensapp-a9bd9",
  storageBucket: "citizensapp-a9bd9.appspot.com",
  messagingSenderId: "911458998250",
  appId: "1:911458998250:web:0c4d4c935c3784d6f50493",
  measurementId: "G-Q556QCYZ5S"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export { auth };
