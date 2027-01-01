import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import '@fontsource-variable/inter/index.css'
import './select.css'
import './styles.css'
const node = document.getElementById('root')!
const tree = <App path={location.pathname} />
if (node.childElementCount) hydrateRoot(node, tree)
else createRoot(node).render(tree)
import './consumer.css'
import './world.css'
import './parts.css'
import './scan.css'
import './food.css'
import './periodic.css'
import './symbol.css'
import './pet.css'
