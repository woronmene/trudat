"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const location_service_1 = __importDefault(require("../lib/location-service"));
const prisma = new client_1.PrismaClient();
/**
 * Script to classify all existing votes using the Location table
 * This creates VoteLocation records for all votes that don't have them
 */
async function classifyAllVotes() {
    console.log('🚀 Starting vote classification with LocationService integration...');
    try {
        // Get all votes with coordinates
        const allVotes = await prisma.vote.findMany({
            where: {
                latitude: { gt: -90, lt: 90 },
                longitude: { gt: -180, lt: 180 }
            },
            select: {
                id: true,
                latitude: true,
                longitude: true
            }
        });
        // Get votes that already have VoteLocation records
        const votesWithLocation = await prisma.voteLocation.findMany({
            select: { voteId: true }
        });
        const voteIdsWithLocation = new Set(votesWithLocation.map(vl => vl.voteId));
        const votesWithoutLocation = allVotes.filter(vote => !voteIdsWithLocation.has(vote.id));
        console.log(`📊 Found ${votesWithoutLocation.length} votes without VoteLocation records`);
        if (votesWithoutLocation.length === 0) {
            console.log('✅ All votes already have VoteLocation records');
            return;
        }
        const batchSize = 50;
        let processedCount = 0;
        let successCount = 0;
        let errorCount = 0;
        for (let i = 0; i < votesWithoutLocation.length; i += batchSize) {
            const batch = votesWithoutLocation.slice(i, i + batchSize);
            console.log(`🔄 Processing batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(votesWithoutLocation.length / batchSize)} (${batch.length} votes)`);
            for (const vote of batch) {
                try {
                    await location_service_1.default.createVoteLocation({
                        voteId: vote.id,
                        latitude: vote.latitude,
                        longitude: vote.longitude
                    });
                    successCount++;
                }
                catch (error) {
                    console.error(`❌ Error processing vote ${vote.id}:`, error.message);
                    errorCount++;
                }
                processedCount++;
                if (processedCount % 100 === 0) {
                    console.log(`📈 Progress: ${processedCount}/${votesWithoutLocation.length} votes processed`);
                }
            }
            if (i + batchSize < votesWithoutLocation.length) {
                await new Promise(resolve => setTimeout(resolve, 500));
            }
        }
        console.log('\n📊 Classification Results:');
        console.log(`✅ Successfully processed: ${successCount} votes`);
        console.log(`❌ Errors: ${errorCount} votes`);
        console.log(`📈 Total processed: ${processedCount} votes`);
    }
    catch (error) {
        console.error('❌ Error in vote classification:', error);
    }
    finally {
        await prisma.$disconnect();
    }
}
// Run the script
if (require.main === module) {
    classifyAllVotes()
        .then(() => {
        console.log('🎉 Vote classification script completed successfully!');
        process.exit(0);
    })
        .catch((error) => {
        console.error('💥 Script failed:', error);
        process.exit(1);
    });
}
