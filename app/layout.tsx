import type { Metadata } from "next";
import AuthGate from "@/components/layouts/AuthGate";
import Header from "@/components/layouts/Header/Header";
// Pretendard 가변 폰트를 npm 패키지에서 자체 호스팅 (한글 unicode-range 동적 서브셋)
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "LOA SCHEDULE",
  description: "LostArk Schedule - 로아 스케쥴",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="h-full antialiased"
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("theme")==="dark")document.documentElement.classList.add("dark");if(!localStorage.getItem("access_token")&&location.pathname!=="/login")location.replace("/login")}catch(e){}`,
          }}
        />
      </head>
      <body className="flex min-h-full flex-col pt-[60px] md:pt-[76px]">
        <AuthGate>
          <Header />
          {children}
        </AuthGate>
      </body>
    </html>
  );
}
