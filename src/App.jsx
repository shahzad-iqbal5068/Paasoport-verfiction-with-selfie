import { useState } from "react";

import "./App.css";
import Uploadpassport from "./components/Uploadpassport";
import UploadImage from "./components/UploadImage";

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <h1 className="text-3xl font-bold ">Hello world!</h1>
      {/* <Uploadpassport /> */}
      <UploadImage />
    </>
  );
}

export default App;
