// Direct visits use the same storefront components with a small browser runtime.
// Navigating here from another Next route still uses the regular app router.
import { hydrate } from 'preact/compat';
import StoreShell from '@/components/StoreShell';
import Home from '@/app/page';

hydrate(<StoreShell><Home /></StoreShell>, document.getElementById('studio-home'));
