import { DemoProvider } from '../demo-state';
export default function Layout({children}:{children:React.ReactNode}) {
  return <DemoProvider>{children}</DemoProvider>;
}
