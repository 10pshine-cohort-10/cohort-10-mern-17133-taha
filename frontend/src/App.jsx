import { Toaster } from "react-hot-toast";
import LoginPage from "./pages/LoginPage";

function App() {
  return (
    <>
      <Toaster position="top-center" />
      <LoginPage />
    </>
  );
}

export default App;