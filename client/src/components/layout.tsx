import * as React from 'react';
import Header from './header';
import Footer from './footer';

interface LayoutProps {
  pathname: string;
  children: React.ReactNode;
  /** 왼쪽 폴더 목록처럼 본문 옆에 붙는 영역 */
  sidebar?: React.ReactNode;
}

const Layout = ({ pathname, children, sidebar }: LayoutProps) => (
  <div
    className={`flex flex-col overflow-x-clip ${pathname === '/' ? 'h-dvh min-h-[560px]' : 'min-h-screen'}`}
  >
    <Header pathname={pathname} wide={Boolean(sidebar)} />
    {sidebar ? (
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {sidebar}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    ) : (
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    )}
    <Footer />
  </div>
);

export default Layout;
