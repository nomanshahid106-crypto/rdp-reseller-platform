import {NextResponse} from 'next/server'; import {getDB} from '@/lib/db'; export async function GET(){return NextResponse.json({packages:getDB().packages.filter(p=>p.isActive)});}
