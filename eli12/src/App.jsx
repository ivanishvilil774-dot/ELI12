import { useEffect, useState } from "react";
import SideBar from "./components/SideBar";
import Input from "./components/Input";

function App() {
    const [chats, setChats] = useState(() => {
        const saved = localStorage.getItem("chats");
        if (saved) {
            const parsed = JSON.parse(saved);
            return parsed;
        }
        const initialChat = {
            id: Date.now(),
            title: "Welcome Chat",
            messages: []
        };
        return [initialChat];
    });

    const [activeChatId, setActiveChatId] = useState(() => {
        const savedId = localStorage.getItem("activeChatId");
        if (savedId) return parseInt(savedId);
        return chats[0]?.id || null;
    });

    // Save to localStorage
    useEffect(() => {
        localStorage.setItem("chats", JSON.stringify(chats));
        if (activeChatId) {
            localStorage.setItem("activeChatId", activeChatId.toString());
        }
    }, [chats, activeChatId]);

    // Find active chat
    const activeChat = chats.find(chat => chat.id === activeChatId) || chats[0] || null;

    const addNewChat = () => {
        const newChat = {
            id: Date.now(),
            title: "New Chat",
            messages: []
        };
        setChats(prev => [newChat, ...prev]);
        setActiveChatId(newChat.id);
    };

    const updateChatMessages = (chatId, newMessages) => {
        if (!chatId) return;
        
        setChats(prevChats =>
            prevChats.map(chat => {
                if (chat.id === chatId) {
                    // Update title if it's still default
                    let newTitle = chat.title;
                    if (chat.title === "New Chat" || chat.title === "Welcome Chat") {
                        const firstUserMessage = Array.isArray(newMessages) 
                            ? newMessages.find(msg => msg.isUser)
                            : null;
                        if (firstUserMessage && firstUserMessage.content) {
                            newTitle = firstUserMessage.content.substring(0, 30);
                            if (firstUserMessage.content.length > 30) newTitle += "...";
                        }
                    }
                    
                    return {
                        ...chat,
                        title: newTitle,
                        messages: Array.isArray(newMessages) ? newMessages : []
                    };
                }
                return chat;
            })
        );
    };

    const deleteChat = (chatId) => {
        const newChats = chats.filter(chat => chat.id !== chatId);
        setChats(newChats);
        
        if (activeChatId === chatId) {
            setActiveChatId(newChats.length > 0 ? newChats[0].id : null);
        }
    };

    return (
        <div className="flex h-screen bg-gray-50">
            <SideBar
                chats={chats}
                activeChatId={activeChatId}
                setActiveChatId={setActiveChatId}
                addNewChat={addNewChat}
                deleteChat={deleteChat}
            />

            <main className="flex-1 overflow-hidden">
                {activeChat ? (
                    <Input
                        key={activeChat.id}
                        chat={activeChat}
                        setMessages={(newMessages) => updateChatMessages(activeChatId, newMessages)}
                    />
                ) : (
                    <div className="h-full flex items-center justify-center p-4">
                        <div className="text-center p-8 bg-white rounded-lg shadow max-w-md w-full">
                            <h2 className="text-xl font-semibold mb-4">Create a Chat to Get Started</h2>
                            <p className="text-gray-600 mb-6">
                                ELI12 explains complex topics in simple terms.
                            </p>
                            <button
                                onClick={addNewChat}
                                className="w-full bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800"
                            >
                                + Create New Chat
                            </button>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default App;