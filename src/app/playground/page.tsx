import type { Metadata } from 'next';
import PlaygroundPage from '@/components/PlaygroundPage';

export const metadata: Metadata = { title: 'Playground | Sanyam Sharma', description: 'Small ideas you can play with, each answering one everyday problem.' };

export default function Playground() { return <PlaygroundPage />; }
