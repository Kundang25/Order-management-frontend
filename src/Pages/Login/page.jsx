import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faRightToBracket } from "@fortawesome/free-solid-svg-icons";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import Logo from "../../assets/Chief.jpg";
import Google from "../../assets/Google.jsx";
import { useAuth } from "@/contexts/authContext";
import { motion, AnimatePresence } from "framer-motion";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase/firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
} from "firebase/auth";
import { useNavigate, useLocation } from "react-router-dom";

const Login = () => {
  const [activeTab, setActiveTab] = useState("account");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSuccess, setResetSuccess] = useState(false);
  const [role, setRole] = useState("staff");
  const [isLoggedOut, setIsLoggedOut] = useState(false);
  const [loginRole, setLoginRole] = useState("staff");

  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.3 },
    },
    exit: {
      opacity: 0,
      transition: { duration: 0.3 },
    },
  };

  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (direction) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
    }),
  };

  useEffect(() => {
    const checkIfLoggedOut = async () => {
      const params = new URLSearchParams(location.search);
      if (params.get("logout") === "true") {
        setIsLoggedOut(true);
        window.history.replaceState({}, document.title, "/login");
        return;
      }

      if (currentUser && currentUser.uid && !isLoggedOut) {
        try {
          const userDoc = await getDoc(doc(db, "users", currentUser.uid));

          if (userDoc.exists()) {
            const userData = userDoc.data();
            if (userData.role === "admin") {
              navigate("/HomePage");
            } else if (userData.role === "staff") {
              navigate("/Staff");
            } else {
              navigate("/HomePage");
            }
          } else {
            console.error("User document not found in Firestore");
            setError("User profile not found. Please contact support.");
          }
        } catch (err) {
          console.error("Error fetching user data:", err);
          setError("Error loading user profile. Please try again.");
        }
      }
    };

    checkIfLoggedOut();
  }, [currentUser, navigate, isLoggedOut, location.search]);

  const handleSignUp = async (e) => {
    e.preventDefault();
    try {
      setError("");
      setLoading(true);

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await setDoc(doc(db, "users", userCredential.user.uid), {
        uid: userCredential.user.uid,
        name,
        email,
        role,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      setIsLoggedOut(false);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setError("");
      setLoading(true);
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      const userDoc = await getDoc(doc(db, "users", userCredential.user.uid));

      if (userDoc.exists()) {
        const userData = userDoc.data();
        if (userData.role !== loginRole) {
          await auth.signOut();
          throw new Error(
            `Incorrect role selected. You are registered as a ${userData.role}. Please select the correct role and try again.`
          );
        }
        
        // Set isLoggedOut to false to allow navigation
        setIsLoggedOut(false);
        
        // Navigate based on user role
        if (userData.role === "admin") {
          navigate("/HomePage");
        } else if (userData.role === "staff") {
          navigate("/Staff");
        } else {
          navigate("/HomePage");
        }
      } else {
        throw new Error("User profile not found. Please contact support.");
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleGoogleSignIn = async () => {
    try {
      setError("");
      setLoading(true);

      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      const userDoc = await getDoc(doc(db, "users", result.user.uid));

      if (!userDoc.exists()) {
        await setDoc(doc(db, "users", result.user.uid), {
          uid: result.user.uid,
          name: result.user.displayName,
          email: result.user.email,
          role: "staff", 
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        setIsLoggedOut(false);
        navigate("/Staff");
      } else {
        const userData = userDoc.data();
        setIsLoggedOut(false);
        if (userData.role === "admin") {
          navigate("/HomePage");
        } else {
          navigate("/Staff");
        }
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    try {
      setError("");
      setLoading(true);
      await sendPasswordResetEmail(auth, resetEmail);
      setResetSuccess(true);
      setShowForgotPassword(false);
      alert("Password reset email sent! Please check your inbox.");
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="bg-gray-200 min-h-screen flex items-center justify-center p-4">
      <motion.div
        className="grid md:grid-cols-2 grid-cols-1 bg-white w-full max-w-4xl rounded-lg shadow-lg"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        <motion.div
          className="flex justify-center items-center p-4 md:p-10"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <img
            src={Logo}
            alt="Logo"
            className="w-48 h-48 md:w-96 md:h-96 object-contain"
          />
        </motion.div>

        <div className="w-full p-4 md:p-10">
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Alert variant="destructive" className="mb-4">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {showForgotPassword ? (
              <motion.form
                onSubmit={handleForgotPassword}
                className="mt-4 flex flex-col items-center h-[400px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="w-full max-w-md space-y-4">
                  <h2 className="text-xl font-bold text-center">
                    Reset Password
                  </h2>
                  <div className="space-y-1">
                    <div className="text-sm font-medium text-gray-700 px-1">
                      Email
                    </div>
                    <Input
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      className="w-full h-10 bg-white"
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-green-600 text-lg md:text-xl mt-4"
                    disabled={loading}
                  >
                    Send Reset Link
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => setShowForgotPassword(false)}
                  >
                    Back to Login
                  </Button>
                </div>
              </motion.form>
            ) : (
              <Tabs
                defaultValue="Signup"
                className="w-full"
                onValueChange={setActiveTab}
              >
                <motion.div
                  className="flex flex-col items-center"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <FontAwesomeIcon
                    icon={activeTab === "Signup" ? faUser : faRightToBracket}
                    className="w-12 h-12 md:w-16 md:h-16 text-blue-600 mt-4 hidden md:block"
                  />
                  <h1 className="text-xl md:text-3xl font-bold mt-2 text-center">
                    {activeTab === "Signup" ? "Create an account" : "Welcome"}
                  </h1>
                </motion.div>

                <div className="mt-4 flex justify-center">
                  <TabsList className="bg-white">
                    <TabsTrigger
                      value="Signup"
                      className="w-44 data-[state=active]:border-b-2 data-[state=active]:border-blue-600"
                    >
                      Sign Up
                    </TabsTrigger>
                    <TabsTrigger
                      value="Login"
                      className="w-44 data-[state=active]:border-b-2 data-[state=active]:border-blue-600"
                    >
                      Login
                    </TabsTrigger>
                  </TabsList>
                </div>

                <AnimatePresence mode="wait">
                  <TabsContent value="Signup" className="mt-0">
                    <motion.form
                      onSubmit={handleSignUp}
                      className="mt-4 flex flex-col items-center h-[400px]"
                      initial="enter"
                      animate="center"
                      exit="exit"
                      variants={slideVariants}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="w-full max-w-md space-y-4">
                        <div className="space-y-1">
                          <div className="text-sm font-medium text-gray-700 px-1">
                            Name
                          </div>
                          <Input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full h-10 bg-white"
                            required
                          />
                        </div>

                        <div className="space-y-1">
                          <div className="text-sm font-medium text-gray-700 px-1">
                            Email
                          </div>
                          <Input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full h-10 bg-white"
                            required
                          />
                        </div>

                        <div className="space-y-1">
                          <div className="text-sm font-medium text-gray-700 px-1">
                            Password
                          </div>
                          <Input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full h-10 bg-white"
                            required
                          />
                        </div>

                        <div className="space-y-1">
                          <div className="text-sm font-medium text-gray-700 px-1">
                            Role
                          </div>
                          <select
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            className="w-full h-10 bg-white border rounded-md px-3"
                            required
                          >
                            <option value="staff">Staff</option>
                            <option value="admin">Admin</option>
                          </select>
                        </div>

                        <Button
                          type="submit"
                          className="w-full bg-blue-600 text-lg md:text-xl mt-4"
                          disabled={loading}
                        >
                          Create Account
                        </Button>
                      </div>
                    </motion.form>
                  </TabsContent>

                  <TabsContent value="Login" className="mt-0">
                    <motion.form
                      onSubmit={handleLogin}
                      className="mt-4 flex flex-col items-center h-[400px]"
                      initial="enter"
                      animate="center"
                      exit="exit"
                      variants={slideVariants}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="w-full max-w-md space-y-4">
                        <div className="space-y-1">
                          <div className="text-sm font-medium text-gray-700 px-1">
                            Email
                          </div>
                          <Input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full h-10 bg-white"
                            required
                          />
                        </div>

                        <div className="space-y-1">
                          <div className="text-sm font-medium text-gray-700 px-1">
                            Password
                          </div>
                          <Input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full h-10 bg-white"
                            required
                          />
                        </div>

                        <div className="space-y-1">
                          <div className="text-sm font-medium text-gray-700 px-1">
                            Role
                          </div>
                          <select
                            value={loginRole}
                            onChange={(e) => setLoginRole(e.target.value)}
                            className="w-full h-10 bg-white border rounded-md px-3"
                            required
                          >
                            <option value="staff">Staff</option>
                            <option value="admin">Admin</option>
                          </select>
                        </div>

                        <div className="flex justify-end">
                          <Button
                            type="button"
                            variant="link"
                            className="text-sm text-blue-600"
                            onClick={() => setShowForgotPassword(true)}
                          >
                            Forgot Password?
                          </Button>
                        </div>

                        <Button
                          type="submit"
                          className="w-full bg-blue-600 hover:bg-green-600 text-lg md:text-xl mt-4"
                          disabled={loading}
                        >
                          Login
                        </Button>

                        <div className="relative">
                          <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                          </div>
                          <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-white px-2 text-gray-500">
                              Or continue with
                            </span>
                          </div>
                        </div>

                        <Button
                          type="button"
                          variant="outline"
                          className="w-full border-2"
                          onClick={handleGoogleSignIn}
                          disabled={loading}
                        >
                          <Google />
                          Google
                        </Button>
                      </div>
                    </motion.form>
                  </TabsContent>
                </AnimatePresence>
              </Tabs>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
