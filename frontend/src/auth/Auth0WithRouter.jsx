import { Auth0Provider } from "@auth0/auth0-react";
import { useNavigate } from "react-router";

/** Auth0Provider que, al volver del inicio de sesión, regresa a la página donde estaba el usuario. */
export default function Auth0WithRouter({ children }) {
  const navigate = useNavigate();
  return (
    <Auth0Provider
      domain={import.meta.env.VITE_AUTH0_DOMAIN}
      clientId={import.meta.env.VITE_AUTH0_CLIENT_ID}
      authorizationParams={{ redirect_uri: window.location.origin + import.meta.env.BASE_URL }}
      onRedirectCallback={(appState) => navigate(appState?.returnTo ?? "/", { replace: true })}
    >
      {children}
    </Auth0Provider>
  );
}
