import { NextRequest, NextResponse } from 'next/server';

// Generate names on-the-fly to simulate 1M names
const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emma', 'James', 'Olivia', 'Robert', 'Sophia', 
  'William', 'Ava', 'Richard', 'Isabella', 'Thomas', 'Mia', 'Charles', 'Charlotte', 'Daniel', 'Amelia'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
  'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'];

function generateName(index: number): string {
  const firstName = firstNames[index % firstNames.length];
  const lastName = lastNames[Math.floor(index / firstNames.length) % lastNames.length];
  const number = Math.floor(index / (firstNames.length * lastNames.length));
  return number > 0 ? `${firstName} ${lastName} ${number}` : `${firstName} ${lastName}`;
}

function searchNames(query: string, limit: number = 20) {
  const results = [];
  const lowerQuery = query.toLowerCase();
  
  // Search through virtual 1M names
  for (let i = 0; i < 1000000 && results.length < limit; i++) {
    const name = generateName(i);
    if (name.toLowerCase().includes(lowerQuery)) {
      results.push({
        id: `user-${i}`,
        name: name,
        email: `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`
      });
    }
  }
  
  return results;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q') || '';

  if (!query.trim()) {
    return NextResponse.json({ success: false, data: [] });
  }

  // Simulate slight network delay
  await new Promise(resolve => setTimeout(resolve, 100));

  const results = searchNames(query, 20);

  return NextResponse.json({
    success: true,
    data: results
  });
}