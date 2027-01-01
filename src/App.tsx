import { Fragment } from "react";
import { RoutesPage } from "./routes";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "sonner";

function App() {
  return (
    <BrowserRouter>
      <Fragment>
        <Toaster position="top-right" richColors closeButton />
        <RoutesPage />
      </Fragment>
    </BrowserRouter>
  );
}

export default App;