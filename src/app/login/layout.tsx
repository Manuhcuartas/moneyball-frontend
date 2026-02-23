export default function LoginLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // Standalone layout without navbar/footer for the login page
    return <>{children}</>;
}
