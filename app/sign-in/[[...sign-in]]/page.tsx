import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0a0f1a]">
      <SignIn
        appearance={{
          variables: {
            colorBackground: "#0a0f1a",
            colorText: "#f1f5f9",
            colorInputBackground: "rgba(255,255,255,0.05)",
            colorInputText: "#f1f5f9",
          },
        }}
      />
    </div>
  );
}
