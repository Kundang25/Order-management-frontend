import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getMessaging } from "firebase/messaging";
import { getFirestore} from "firebase/firestore"

// const firebaseConfig = {
//     apiKey: "AIzaSyADrYksK4Jum1vK77auDRWEvNEfrYk70yY",
//   authDomain: "canteen-manager-47975.firebaseapp.com",
//   projectId: "canteen-manager-47975",
//   storageBucket: "canteen-manager-47975.firebasestorage.app",
//   messagingSenderId: "403717545101",
//   appId: "1:403717545101:web:49693cf69e560bea1696c4",
//   measurementId: "G-CH9WJ2R0YL"
// };
const firebaseConfig = {
  apiKey: "AIzaSyBi11awtnOom1IF-2JIsCbPUpIq1Hg84hM",
  authDomain: "easy-eats-canteen.firebaseapp.com",
  projectId: "easy-eats-canteen",
  storageBucket: "easy-eats-canteen.firebasestorage.app",
  messagingSenderId: "850230168932",
  appId: "1:850230168932:web:11239b2c61985bb0133e71",
  measurementId: "G-6B44WD305W"
};
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const messaging = getMessaging(app);
const db = getFirestore(app);

export { app, analytics, auth, messaging ,db };
