import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { startSharedFields } from './shared-fields';

const root = document.getElementById('root')!;
createRoot(root).render(<App />);
startSharedFields(root);
