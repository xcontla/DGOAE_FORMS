import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router";
import { useSession } from "./auth/SessionProvider.jsx";
import { FeedbackProvider } from "./components/Feedback.jsx";
import { Loading } from "./components/Status.jsx";
import { SkipLink } from "./components/Page.jsx";
import Login from "./pages/Login.jsx";
import ResponseForm from "./pages/ResponseForm.jsx";
import Submitted from "./pages/Submitted.jsx";
import Credits from "./pages/Credits.jsx";
import Contact from "./pages/Contact.jsx";
import NotFound from "./pages/NotFound.jsx";

// Las páginas privadas se cargan aparte: quien solo responde no las descarga.
const Home = lazy(() => import("./pages/Home.jsx"));
const FormEditor = lazy(() => import("./pages/FormEditor.jsx"));
const Preview = lazy(() => import("./pages/Preview.jsx"));
const Saved = lazy(() => import("./pages/Saved.jsx"));
const AllowedEmails = lazy(() => import("./pages/AllowedEmails.jsx"));

function Private({ children }) {
  const { user, loading } = useSession();
  if (loading) return <Loading />;
  if (!user) return <Login />;
  return <Suspense fallback={<Loading />}>{children}</Suspense>;
}

export default function App() {
  return (
    <FeedbackProvider>
      <SkipLink />
      <Routes>
        {/* Públicas: disponibles con o sin sesión. */}
        <Route path="/responseform/:global_id" element={<ResponseForm />} />
        <Route path="/submitted/:global_id" element={<Submitted />} />
        <Route path="/credits" element={<Credits />} />
        <Route path="/contact" element={<Contact />} />

        {/* Privadas: sin sesión muestran la pantalla de inicio de sesión. */}
        <Route path="/" element={<Private><Home /></Private>} />
        <Route path="/form/:id" element={<Private><FormEditor /></Private>} />
        <Route path="/viewresponse/:id" element={<Private><Preview /></Private>} />
        <Route path="/saveform/:id" element={<Private><Saved /></Private>} />
        <Route path="/admin/usuarios" element={<Private><AllowedEmails /></Private>} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </FeedbackProvider>
  );
}
