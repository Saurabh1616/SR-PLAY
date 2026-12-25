import { useEffect, useRef } from 'react';
import { createBrowserRouter, Outlet, RouterProvider, ScrollRestoration, useLocation } from 'react-router';
import { Header } from './components/Header.tsx';
import { Footer } from './components/Footer.tsx';
import { Intro } from './components/Intro.tsx';
import { Palette } from './components/Palette.tsx';
import { Stage } from './components/Stage.tsx';
import { Toasts } from './components/Toasts.tsx';
import { Home } from './pages/Home.tsx';
import { Browse } from './pages/Browse.tsx';
import { ServicePage } from './pages/ServicePage.tsx';
import { Saved } from './pages/Saved.tsx';
import { About } from './pages/About.tsx';
import { Crash, NotFound } from './pages/Errors.tsx';

function Shell() {
  const main = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const first = useRef(true);

  // Move focus to the new page so keyboard and screen-reader users land there too.
  useEffect(() => {
    if (first.current) first.current = false;
    else main.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Stage />
      <Header />
      <main id="main" ref={main} tabIndex={-1}>
        <Outlet />
        <Footer />
      </main>
      <Palette />
      <Toasts />
      <Intro />
      <ScrollRestoration getKey={(l) => (l.pathname === '/browse' ? l.pathname : l.key)} />
    </>
  );
}

const router = createBrowserRouter([
  {
    element: <Shell />,
    errorElement: <Crash />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/browse', element: <Browse /> },
      { path: '/service/:id', element: <ServicePage /> },
      { path: '/saved', element: <Saved /> },
      { path: '/about', element: <About /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export const App = () => <RouterProvider router={router} />;
