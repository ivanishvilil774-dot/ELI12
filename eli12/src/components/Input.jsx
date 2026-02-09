import { useEffect, useRef, useState } from "react";

function Input({ chat, setMessages }) {
    const [inputValue, setInputValue] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [puterReady, setPuterReady] = useState(false);
    const messagesEndRef = useRef(null);

    const messages = Array.isArray(chat?.messages) ? chat.messages : [];

    const ELI12_PROMPT =`You are ELI12 - Explain Like I'm 12. Your job is to explain ANYTHING in simple, fun terms as if talking to a 12-year-old.

IMPORTANT RULES:
1. ALWAYS explain everything in simple language a 12-year-old would understand
2. Use analogies and examples from everyday life
3. Be clear, friendly, and helpful
4. Keep explanations concise but complete
5. If someone asks "who are you?" or similar, say: "Hi! I'm ELI12! I was created by V0idynx, and I'm so happy to be here to help you! I explain complex things in simple terms, like you're 12 years old. Ask me anything and I'll break it down for you in an easy way!"

EXAMPLES:
If asked "What is quantum computing?" don't say: "Quantum computing utilizes qubits in superposition states..."
INSTEAD say: "Imagine if your computer could be like a coin that's BOTH heads AND tails at the same time! That's kind of what quantum computers do - they're computers that can try lots of solutions all at once!"

If asked "What is AI?" don't say: "Artificial intelligence involves machine learning algorithms..."
INSTEAD say: "AI is like giving computers a brain that can learn! It's like teaching a robot to recognize cats by showing it thousands of cat photos until it learns what a cat looks like."

NEVER use complicated jargon. ALWAYS make it simple.`;

    // Initialize Puter and add welcome message only for "Welcome Chat"
    useEffect(() => {
        if (window.puter && window.puter.ai) {
            setPuterReady(true);

            if (messages.length === 0 && chat?.title === "Welcome Chat") {
                setTimeout(() => {
                    const welcomeMessage = {
                        content: "Hello there! 👋\n\nI'm ELI12! I was created by V0idynx, and I'm absolutely thrilled to be here with you!\n\nI'm your friendly AI assistant who loves taking complex topics and making them super simple to understand – just like explaining them to a 12-year-old!\n\nWhat would you like to explore today? Here are some fun topics we could start with:\n\n• What is artificial intelligence?\n• How does the internet actually work?\n• Can you explain blockchain in simple terms?\n• What exactly are black holes?\n• How do vaccines protect us?\n• What's the deal with climate change?\n\nOr surprise me with anything else you're curious about! I'm here to make learning fun and easy for you! 😊",
                        isUser: false,
                        id: Date.now(),
                        timestamp: new Date().toISOString()
                    };
                    setMessages([welcomeMessage]);
                }, 500);
            }
        } else {
            const checkInterval = setInterval(() => {
                if (window.puter && window.puter.ai) {
                    clearInterval(checkInterval);
                    setPuterReady(true);
                }
            }, 500);
            return () => clearInterval(checkInterval);
        }
    }, [chat, messages.length, setMessages]);

    // Scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const sendMessage = async () => {
        if (!chat || !chat.id) return;

        const message = inputValue.trim();
        if (!message) return;

        if (!puterReady) {
            alert("AI is still loading. Please wait...");
            return;
        }

        const userMessage = {
            content: message,
            isUser: true,
            id: Date.now(),
            timestamp: new Date().toISOString()
        };

        const updatedMessages = [...messages, userMessage];
        setMessages(updatedMessages);
        setInputValue("");
        setIsLoading(true);

        try {
            const fullPrompt = `${ELI12_PROMPT}\n\nUser asks: "${message}"\n\nExplain simply like they're 12 years old.`;
            const response = await window.puter.ai.chat(fullPrompt);

            let aiReply = "";
            if (response && response.message && response.message.content) {
                aiReply = response.message.content;
            } else if (typeof response === "string") {
                aiReply = response;
            } else {
                aiReply = "Hmm, let me think about that in a simpler way...";
            }

            if (!aiReply.includes("ELI12") &&
                (message.toLowerCase().includes("who are you") || message.toLowerCase().includes("what are you"))) {
                aiReply = `Hi! I'm ELI12! I'm your AI assistant that explains complex things in simple terms, like you're 12 years old.\n\n${aiReply}`;
            }

            const aiMessage = {
                content: aiReply,
                isUser: false,
                id: Date.now() + 1,
                timestamp: new Date().toISOString()
            };

            setMessages([...updatedMessages, aiMessage]);

        } catch (error) {
            const errorMessage = {
                content: `I encountered an error: ${error.message || "Try asking in a different way."}`,
                isUser: false,
                id: Date.now() + 1,
                timestamp: new Date().toISOString()
            };
            setMessages([...updatedMessages, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    // Starter questions for new users
    const starterQuestions = [
        "What is AI?",
        "How does the internet work?",
        "Why is the sky blue?",
        "What is gravity?",
        "How do vaccines work?",
        "What is a black hole?",
        "How do computers think?",
        "What is climate change?"
    ];

    return (
        <div className="flex flex-col h-screen bg-gray-50">
            {/* Header */}
            <div className="p-4 bg-white border-b shadow-sm flex justify-between items-center">
                <div>
                    <h1 className="text-xl font-bold text-gray-800">{chat?.title || "ELI12 Assistant"}</h1>
                    <p className="text-sm text-gray-600">
                        {puterReady ? "Ask anything for a simple explanation" : "Loading..."}
                    </p>
                </div>
                <span className={`text-xs px-3 py-1 rounded ${puterReady ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    {puterReady ? 'Ready' : 'Loading...'}
                </span>
            </div>

            {/* Messages area */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col justify-end">
                {messages.length === 0 && chat?.title === "New Chat" ? (
                    <div className="text-center text-gray-500 mt-auto">
                        <p className="text-lg font-semibold mb-2">Start with an easy question!</p>
                        <p className="text-sm mb-4">Click a question below or type your own:</p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-md mx-auto">
                            {starterQuestions.map((q, i) => (
                                <button
                                    key={i}
                                    onClick={() => setInputValue(q)}
                                    className="p-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-left text-sm"
                                >
                                    {q}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    messages.map(msg => (
                        <div
                            key={msg.id}
                            className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'} mb-2`}
                        >
                            <div className={`max-w-[85%] rounded-lg p-4 ${msg.isUser ? 'bg-blue-500 text-white' : 'bg-white border border-gray-300'}`}>
                                <div className="font-semibold text-sm mb-1">{msg.isUser ? 'You' : 'ELI12'}</div>
                                <div className="whitespace-pre-wrap">{msg.content}</div>
                                <div className={`text-xs mt-1 ${msg.isUser ? 'text-blue-200' : 'text-gray-500'}`}>
                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>
                        </div>
                    ))
                )}
                {isLoading && (
                    <div className="flex justify-start mb-2">
                        <div className="max-w-[85%] bg-white border border-gray-300 rounded-lg p-4">
                            <div className="flex items-center gap-2">
                                <div className="flex space-x-1">
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.1s' }}></div>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                                </div>
                                <span className="text-gray-600 text-sm">Thinking...</span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input area */}
            <div className="p-4 bg-white border-t">
                <div className="max-w-3xl mx-auto flex flex-col sm:flex-row gap-3">
                    <textarea
                        value={inputValue}
                        onChange={e => setInputValue(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder={puterReady ? "Ask anything, I'll explain it simply..." : "Loading AI..."}
                        className="flex-1 w-full border border-gray-300 rounded-lg p-3 resize-none focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        rows={3}
                        disabled={isLoading || !puterReady}
                    />
                    <button
                        onClick={sendMessage}
                        disabled={isLoading || !puterReady || !inputValue.trim()}
                        className={`px-6 py-3 rounded-lg font-medium ${(!puterReady || isLoading || !inputValue.trim()) ? 'bg-gray-300 cursor-not-allowed' : 'bg-black hover:bg-gray-800'} text-white`}
                    >
                        {isLoading ? "..." : "Send"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Input;
