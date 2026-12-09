import { SignIn } from "@clerk/nextjs";

export default function PaginaSignIn() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <SignIn />
    </main>
  );
}
