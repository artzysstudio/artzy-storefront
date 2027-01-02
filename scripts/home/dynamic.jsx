import { lazy, Suspense } from 'preact/compat';

export default function dynamic(load) {
  const Component = lazy(load);
  return function DynamicComponent(props) {
    return <Suspense fallback={null}><Component {...props} /></Suspense>;
  };
}
