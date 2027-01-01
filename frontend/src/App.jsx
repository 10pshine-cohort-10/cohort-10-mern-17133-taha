import { Toaster } from "react-hot-toast";
import SignupPage from "./pages/SignupPage.jsx";

function App() {
  return (
    <>
      <Toaster position="top-center" />
      <SignupPage />
    </>
  );
}

export default App;