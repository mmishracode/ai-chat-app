import { NextRequest, NextResponse } from 'next/server';

const mockResponses = [
  `I'll help you understand Next.js 14 with the App Router. Here's a comprehensive guide:

Next.js 14 introduces several powerful features that make building React applications more efficient and performant.

\`\`\`typescript
// app/page.tsx - Server Component by default
export default async function Home() {
  const data = await fetch('https://api.example.com/data');
  return <div>{data.title}</div>;
}
\`\`\`

The App Router brings these key improvements:

1. **Server Components**: React components that run on the server by default, reducing client-side JavaScript
2. **Streaming**: Progressive rendering with Suspense boundaries
3. **Nested Layouts**: Share UI across routes efficiently
4. **Route Handlers**: API routes with enhanced capabilities

This architecture enables better performance through automatic code splitting and optimized data fetching.`,

  `Let me explain React Query (TanStack Query) and its benefits:

React Query is a powerful data-fetching library that simplifies server state management in React applications.

\`\`\`typescript
import { useQuery } from '@tanstack/react-query';

function UserProfile() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['user'],
    queryFn: () => fetch('/api/user').then(res => res.json())
  });
  
  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error loading data</div>;
  
  return <div>{data.name}</div>;
}
\`\`\`

Key features include:
- Automatic caching and background refetching
- Request deduplication
- Optimistic updates
- Infinite scrolling support
- Pagination helpers

It eliminates the need for global state management for server data.`,

  `Here's how to implement streaming responses in a chat application:

Streaming allows you to display responses token-by-token, creating a more engaging user experience similar to ChatGPT or Claude.

\`\`\`typescript
async function streamResponse(text: string) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      for (let i = 0; i < text.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 20));
        controller.enqueue(encoder.encode(text[i]));
      }
      controller.close();
    }
  });
  
  return new Response(stream);
}
\`\`\`

This creates a smooth typing effect where characters appear one by one, making the AI feel more responsive and natural.`,
];

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json();
    
    if (!message) {
      return NextResponse.json({ error: 'Message required' }, { status: 400 });
    }

    // Get a random response
    const response = mockResponses[Math.floor(Math.random() * mockResponses.length)];
    
    // Create a streaming response
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        // Stream the response character by character
        for (let i = 0; i < response.length; i++) {
          await new Promise(resolve => setTimeout(resolve, 20)); // 20ms delay per character
          controller.enqueue(encoder.encode(response[i]));
        }
        controller.close();
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}