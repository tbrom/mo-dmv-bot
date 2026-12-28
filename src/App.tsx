import Chatbot from './components/Chatbot';
import Sidebar from './components/Sidebar';
import { useChat } from './chat/useChat';

export default function App() {
  const chat = useChat();

  return (
    <div className="app-container">
      <Sidebar onAsk={chat.ask} disabled={chat.status.kind === 'waiting'} />
      <Chatbot {...chat} />
    </div>
  );
}
