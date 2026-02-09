import { useState } from "react";

function SideBar({ chats, activeChatId, setActiveChatId, addNewChat, deleteChat }) {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    return (
        <>
            {/* Mobile Menu Button */}
            <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden fixed top-4 left-4 z-50 p-2 bg-black text-white rounded-lg"
            >
                {isMobileMenuOpen ? '✕' : '☰'}
            </button>

            {/* Sidebar */}
            <div className={`
                ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} 
                md:translate-x-0 transition-transform duration-300
                fixed md:relative z-40
                bg-gray-100 w-64 h-screen p-4 overflow-y-auto
            `}>
                <h1 className="font-bold text-xl text-center mb-6">ELI12</h1>

                <button
                    onClick={() => {
                        addNewChat();
                        setIsMobileMenuOpen(false);
                    }}
                    className="w-full bg-black text-white py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors mb-6"
                >
                    + New Chat
                </button>

                <h2 className="font-semibold text-gray-600 mb-3">Recent Chats</h2>

                <div className="space-y-2">
                    {chats.length === 0 ? (
                        <p className="text-gray-500 text-sm text-center py-4">
                            No chats yet
                        </p>
                    ) : (
                        chats.map(chat => (
                            <div
                                key={chat.id}
                                className={`group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all ${chat.id === activeChatId
                                        ? "bg-white shadow"
                                        : "bg-gray-50 hover:bg-gray-200"
                                    }`}
                                onClick={() => {
                                    setActiveChatId(chat.id);
                                    setIsMobileMenuOpen(false);
                                }}
                            >
                                <div className="flex-1 min-w-0">
                                    <p className={`font-medium truncate ${chat.id === activeChatId ? "text-black" : "text-gray-700"
                                        }`}>
                                        {chat.title}
                                    </p>
                                    <p className="text-xs text-gray-500 truncate">
                                        {Array.isArray(chat.messages) && chat.messages.length > 0
                                            ? chat.messages[chat.messages.length - 1]?.content?.slice(0, 30) + "..."
                                            : "No messages"}
                                    </p>
                                </div>
                                
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (window.confirm('Delete this chat?')) {
                                            deleteChat(chat.id);
                                        }
                                    }}
                                    className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 p-1 transition-opacity"
                                    title="Delete chat"
                                >
                                    ×
                                </button>
                            </div>
                        ))
                    )}
                </div>

                <div className="mt-8 text-xs text-gray-500 text-center">
                    {chats.length} chat{chats.length !== 1 ? 's' : ''}
                </div>
            </div>

            {/* Overlay for mobile */}
            {isMobileMenuOpen && (
                <div 
                    className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}
        </>
    );
}

export default SideBar;