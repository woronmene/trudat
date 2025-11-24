import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    // Fetch all active locations from the database
    const locations = await prisma.location.findMany({
      where: { 
        isActive: true,
        coordinates: { not: null } // Exclude records with null coordinates
      },
      orderBy: [
        { type: 'asc' }, // continent, country, state, city
        { name: 'asc' }
      ]
    });

    console.log(`Found ${locations.length} location records`);

    // If no locations in database, return a basic hierarchy with common countries
    if (locations.length === 0) {
      console.log('No location records found, returning basic country list');
      const hierarchy = {
        'Global': {
          name: 'Global',
          type: 'continent',
          countries: {
            'Nigeria': {
              name: 'Nigeria',
              code: 'NGA',
              type: 'country',
              states: {},
              cities: []
            },
            'United States': {
              name: 'United States',
              code: 'USA',
              type: 'country',
              states: {},
              cities: []
            },
            'United Kingdom': {
              name: 'United Kingdom',
              code: 'GBR',
              type: 'country',
              states: {},
              cities: []
            },
            'Ghana': {
              name: 'Ghana',
              code: 'GHA',
              type: 'country',
              states: {},
              cities: []
            },
            'South Africa': {
              name: 'South Africa',
              code: 'ZAF',
              type: 'country',
              states: {},
              cities: []
            },
            'Canada': {
              name: 'Canada',
              code: 'CAN',
              type: 'country',
              states: {},
              cities: []
            },
            'Australia': {
              name: 'Australia',
              code: 'AUS',
              type: 'country',
              states: {},
              cities: []
            },
            'Germany': {
              name: 'Germany',
              code: 'DEU',
              type: 'country',
              states: {},
              cities: []
            },
            'France': {
              name: 'France',
              code: 'FRA',
              type: 'country',
              states: {},
              cities: []
            },
            'India': {
              name: 'India',
              code: 'IND',
              type: 'country',
              states: {},
              cities: []
            }
          }
        }
      };
      return NextResponse.json({ hierarchy });
    }

    // Build hierarchy structure from database records
    const hierarchy: any = {};

    locations.forEach(location => {
      const { name, code, type, continent } = location;
      
      if (type === 'continent') {
        if (!hierarchy[name]) {
          hierarchy[name] = {
            name,
            type: 'continent',
            countries: {}
          };
        }
      } else if (type === 'country') {
        const continentName = continent || 'Global';
        if (!hierarchy[continentName]) {
          hierarchy[continentName] = {
            name: continentName,
            type: 'continent',
            countries: {}
          };
        }
        if (!hierarchy[continentName].countries[name]) {
          hierarchy[continentName].countries[name] = {
            name,
            code,
            type: 'country',
            states: {},
            cities: []
          };
        }
      } else if (type === 'state') {
        // Find the country this state belongs to
        const countryName = continent || 'Global';
        if (!hierarchy[countryName]) {
          hierarchy[countryName] = {
            name: countryName,
            type: 'continent',
            countries: {}
          };
        }
        // For states, we need to determine which country they belong to
        // This is a simplified approach - in a real implementation, you'd have proper relationships
        const countryKey = Object.keys(hierarchy[countryName].countries)[0] || 'Global';
        if (!hierarchy[countryName].countries[countryKey]) {
          hierarchy[countryName].countries[countryKey] = {
            name: countryKey,
            code: countryKey,
            type: 'country',
            states: {},
            cities: []
          };
        }
        hierarchy[countryName].countries[countryKey].states[name] = {
          name,
          code,
          type: 'state'
        };
      } else if (type === 'city') {
        // Find the country this city belongs to
        const countryName = continent || 'Global';
        if (!hierarchy[countryName]) {
          hierarchy[countryName] = {
            name: countryName,
            type: 'continent',
            countries: {}
          };
        }
        const countryKey = Object.keys(hierarchy[countryName].countries)[0] || 'Global';
        if (!hierarchy[countryName].countries[countryKey]) {
          hierarchy[countryName].countries[countryKey] = {
            name: countryKey,
            code: countryKey,
            type: 'country',
            states: {},
            cities: []
          };
        }
        hierarchy[countryName].countries[countryKey].cities.push({
          name,
          code,
          type: 'city'
        });
      }
    });

    return NextResponse.json({ hierarchy });
  } catch (error) {
    console.error('Error fetching locations:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 