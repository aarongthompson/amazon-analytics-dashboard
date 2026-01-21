import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  Send,
  Sparkles,
  Bot,
  User,
  Loader2,
  Database,
  History,
  Trash2,
} from "lucide-react";
import type { DataSource, Query } from "@shared/schema";

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-muted-foreground"
        }`}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>
      <div
        className={`flex flex-col gap-1 max-w-[80%] ${isUser ? "items-end" : "items-start"}`}
      >
        <div
          className={`rounded-lg px-4 py-3 text-sm ${
            isUser
              ? "bg-primary text-primary-foreground"
              : "bg-card border border-border"
          }`}
        >
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
        {message.sources && message.sources.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {message.sources.map((source) => (
              <Badge key={source} variant="secondary" className="text-xs">
                {source.replace(/_/g, " ")}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function QueryHistory({ queries, onSelect }: { queries: Query[]; onSelect: (q: string) => void }) {
  if (queries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <History className="h-8 w-8 text-muted-foreground mb-2" />
        <p className="text-sm text-muted-foreground">No query history yet</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-64">
      <div className="space-y-2 p-1">
        {queries.slice(0, 20).map((query) => (
          <button
            key={query.id}
            onClick={() => onSelect(query.question)}
            className="w-full text-left p-3 rounded-lg border border-border hover-elevate text-sm"
            data-testid={`history-item-${query.id}`}
          >
            <p className="line-clamp-2 font-medium">{query.question}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {new Date(query.createdAt).toLocaleString()}
            </p>
          </button>
        ))}
      </div>
    </ScrollArea>
  );
}

export default function AIQuery() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedSources, setSelectedSources] = useState<string[]>([
    "vendor_central",
    "seller_central",
    "marketing_services",
    "keepa",
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: dataSources = [] } = useQuery<DataSource[]>({
    queryKey: ["/api/data-sources"],
  });

  const { data: queryHistory = [] } = useQuery<Query[]>({
    queryKey: ["/api/queries"],
  });

  const connectedSources = dataSources.filter((s) => s.isConnected === 1);

  const queryMutation = useMutation({
    mutationFn: async (question: string) => {
      const response = await apiRequest("POST", "/api/ai-query", {
        question,
        dataSources: selectedSources,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer,
          sources: data.sources,
        },
      ]);
      queryClient.invalidateQueries({ queryKey: ["/api/queries"] });
    },
    onError: () => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I apologize, but I encountered an error processing your query. Please try again.",
        },
      ]);
    },
  });

  const handleSubmit = () => {
    if (!input.trim() || queryMutation.isPending) return;

    const question = input.trim();
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setInput("");
    queryMutation.mutate(question);
  };

  const handleHistorySelect = (question: string) => {
    setInput(question);
  };

  const toggleSource = (source: string) => {
    setSelectedSources((prev) =>
      prev.includes(source)
        ? prev.filter((s) => s !== source)
        : [...prev, source]
    );
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sourceLabels: Record<string, string> = {
    vendor_central: "Vendor Central",
    seller_central: "Seller Central",
    marketing_services: "Marketing Services",
    keepa: "Keepa",
  };

  const exampleQueries = [
    "What were my top 5 selling products last month?",
    "How has my advertising spend changed over time?",
    "Compare my sales performance across marketplaces",
    "What products have the best profit margins?",
    "Analyze my inventory levels and restock needs",
  ];

  return (
    <div className="flex-1 flex overflow-hidden">
      <div className="flex-1 flex flex-col p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            AI Query
          </h1>
          <p className="text-muted-foreground">
            Ask questions about your Amazon data using natural language
          </p>
        </div>

        <Card className="flex-1 flex flex-col min-h-0">
          <CardContent className="flex-1 flex flex-col p-0 min-h-0">
            <ScrollArea ref={scrollRef} className="flex-1 p-4">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                    <Bot className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold">Ask me anything</h3>
                  <p className="text-muted-foreground mt-1 max-w-md mb-6">
                    I can help you analyze your Amazon data, generate reports, and uncover insights from your connected data sources.
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center max-w-lg">
                    {exampleQueries.slice(0, 3).map((query) => (
                      <Button
                        key={query}
                        variant="outline"
                        size="sm"
                        className="text-xs"
                        onClick={() => setInput(query)}
                        data-testid="example-query"
                      >
                        {query}
                      </Button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((message, i) => (
                    <MessageBubble key={i} message={message} />
                  ))}
                  {queryMutation.isPending && (
                    <div className="flex gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                      <div className="flex flex-col gap-2 max-w-[80%]">
                        <div className="rounded-lg px-4 py-3 bg-card border border-border">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Analyzing your data...
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </ScrollArea>

            <div className="border-t border-border p-4">
              <div className="flex gap-2 mb-3 flex-wrap">
                {Object.entries(sourceLabels).map(([key, label]) => {
                  const isConnected = connectedSources.some((s) => s.type === key);
                  return (
                    <div key={key} className="flex items-center space-x-2">
                      <Checkbox
                        id={key}
                        checked={selectedSources.includes(key)}
                        onCheckedChange={() => toggleSource(key)}
                        disabled={!isConnected}
                        data-testid={`checkbox-${key}`}
                      />
                      <Label
                        htmlFor={key}
                        className={`text-xs ${!isConnected ? "text-muted-foreground" : ""}`}
                      >
                        {label}
                        {!isConnected && " (not connected)"}
                      </Label>
                    </div>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <Textarea
                  placeholder="Ask a question about your Amazon data..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit();
                    }
                  }}
                  className="resize-none min-h-[60px]"
                  data-testid="input-query"
                />
                <Button
                  onClick={handleSubmit}
                  disabled={!input.trim() || queryMutation.isPending}
                  className="shrink-0"
                  data-testid="button-send-query"
                >
                  {queryMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="w-80 border-l border-border p-4 hidden lg:block">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <History className="h-4 w-4" />
              Query History
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 px-4 pb-4">
            <QueryHistory queries={queryHistory} onSelect={handleHistorySelect} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
