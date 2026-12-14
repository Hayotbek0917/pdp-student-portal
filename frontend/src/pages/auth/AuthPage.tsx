import { AuthLayout } from "../../app/layouts/AuthLayout";
import { AuthFlowContainer } from "../../features/auth/AuthFlowContainer";

export default function AuthPage() {
  return (
    <AuthLayout>
      <AuthFlowContainer />
    </AuthLayout>
  );
}
