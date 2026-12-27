import { googleCredentials } from "@/lib/access";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return <LoginForm google={googleCredentials() !== null} />;
}
