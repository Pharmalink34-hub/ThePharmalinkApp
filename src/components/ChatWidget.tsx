
"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Loader2, User, Bot, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supportChat } from "@/ai/flows/support-chat-flow";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

type Message = {
    role: 'user' | 'model';
    content: string;
};

export function ChatWidget() {
    const { user } = useAuth();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    
    const viewport = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        if (viewport.current) {
            viewport.current.scrollTop = viewport.current.scrollHeight;
        }
    };

    useEffect(() => {
        if (isOpen) {
           setTimeout(scrollToBottom, 100);
        }
    }, [messages, isOpen]);


    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || loading || !user) return;

        const userMessage: Message = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput("");
        setLoading(true);

        try {
            const history = messages.map(msg => ({
                role: msg.role,
                content: msg.content,
            }));

            const botResponse = await supportChat({ userId: user.uid, history, message: input });

            setMessages(prev => [...prev, { role: 'model', content: botResponse }]);

        } catch (error) {
            console.error("Error getting support response:", error);
            setMessages(prev => [...prev, { role: 'model', content: "I'm having trouble connecting right now. Please try again later." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button
                    size="icon"
                    className="fixed bottom-24 right-4 h-14 w-14 rounded-full shadow-lg z-20"
                >
                    <MessageSquare className="h-7 w-7" />
                    <span className="sr-only">Open Support Chat</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] p-0 flex flex-col h-[70vh]">
                 <DialogHeader className="p-6 pb-4 border-b">
                    <DialogTitle>AI Support Chat</DialogTitle>
                    <CardDescription>Ask "PharmaBot" any questions about using the app.</CardDescription>
                </DialogHeader>
                <div className="flex-1 overflow-hidden">
                    <ScrollArea className="h-full" viewportRef={viewport}>
                        <div className="p-4 space-y-4 pr-6">
                            <div className="flex items-start gap-3">
                                <Avatar className="h-8 w-8 border">
                                    <AvatarFallback><Bot /></AvatarFallback>
                                </Avatar>
                                <div className="bg-muted p-3 rounded-lg rounded-tl-none max-w-[80%]">
                                    <p className="text-sm">Hello! I'm PharmaBot. How can I help you navigate the PharmaLink app today?</p>
                                </div>
                            </div>
                            {messages.map((m, i) => (
                            <div key={i} className={cn("flex items-start gap-3", m.role === 'user' && "justify-end")}>
                                {m.role === 'model' && (
                                    <Avatar className="h-8 w-8 border">
                                        <AvatarFallback><Bot /></AvatarFallback>
                                    </Avatar>
                                )}
                                <div className={cn(
                                    "p-3 rounded-lg max-w-[80%]",
                                    m.role === 'user' ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-muted rounded-tl-none'
                                )}>
                                    <p className="text-sm whitespace-pre-wrap">{m.content}</p>
                                </div>
                                {m.role === 'user' && (
                                    <Avatar className="h-8 w-8 border">
                                        <AvatarFallback><User /></AvatarFallback>
                                    </Avatar>
                                )}
                            </div>
                            ))}
                            {loading && (
                                <div className="flex items-start gap-3">
                                    <Avatar className="h-8 w-8 border">
                                        <AvatarFallback><Bot /></AvatarFallback>
                                    </Avatar>
                                    <div className="bg-muted p-3 rounded-lg rounded-tl-none max-w-[80%]">
                                        <div className="flex items-center gap-2">
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            <span className="text-sm text-muted-foreground">Thinking...</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                </div>
                <div className="p-4 border-t bg-background">
                    <form onSubmit={handleSendMessage} className="flex gap-2">
                        <Input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Type your message..."
                            disabled={loading}
                        />
                        <Button type="submit" disabled={loading || !input.trim()}>
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                            <span className="sr-only">Send</span>
                        </Button>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    );
}

