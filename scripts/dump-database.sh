#!/bin/bash

# TruDat Database Dump Script
# This script creates a comprehensive database dump with timestamp

set -e

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
WEB_APP_DIR="$PROJECT_ROOT/packages/web-app"
DUMP_DIR="$PROJECT_ROOT/database-dumps"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
DUMP_NAME="trudat-dump-$TIMESTAMP"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to show usage
show_usage() {
    echo "TruDat Database Dump Script"
    echo ""
    echo "Usage: $0 [options]"
    echo ""
    echo "Options:"
    echo "  --compress              Compress the dump files (default: true)"
    echo "  --no-compress           Don't compress the dump files"
    echo "  --collections <list>    Comma-separated list of collections to dump (default: all)"
    echo "  --exclude <list>        Comma-separated list of collections to exclude"
    echo "  --output-dir <path>     Custom output directory (default: ./database-dumps/trudat-dump-TIMESTAMP)"
    echo "  --help                  Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0                                    # Full dump with compression"
    echo "  $0 --no-compress                     # Full dump without compression"
    echo "  $0 --collections \"user,poll,vote\"   # Dump specific collections"
    echo "  $0 --exclude \"session,logs\"         # Exclude certain collections"
    echo "  $0 --output-dir /backups/custom      # Custom output directory"
}

# Parse command line arguments
COMPRESS=true
COLLECTIONS=""
EXCLUDE=""
OUTPUT_DIR=""

while [[ $# -gt 0 ]]; do
    case $1 in
        --compress)
            COMPRESS=true
            shift
            ;;
        --no-compress)
            COMPRESS=false
            shift
            ;;
        --collections)
            COLLECTIONS="$2"
            shift 2
            ;;
        --exclude)
            EXCLUDE="$2"
            shift 2
            ;;
        --output-dir)
            OUTPUT_DIR="$2"
            shift 2
            ;;
        --help)
            show_usage
            exit 0
            ;;
        *)
            print_error "Unknown option: $1"
            show_usage
            exit 1
            ;;
    esac
done

# Set default output directory if not provided
if [ -z "$OUTPUT_DIR" ]; then
    OUTPUT_DIR="$DUMP_DIR/$DUMP_NAME"
fi

# Check if web-app directory exists
if [ ! -d "$WEB_APP_DIR" ]; then
    print_error "Web app directory not found: $WEB_APP_DIR"
    exit 1
fi

# Check if Prisma dump script exists
PRISMA_DUMP_SCRIPT="$SCRIPT_DIR/prisma-dump.js"
if [ ! -f "$PRISMA_DUMP_SCRIPT" ]; then
    print_error "Prisma dump script not found: $PRISMA_DUMP_SCRIPT"
    exit 1
fi

print_status "Starting TruDat Database Dump"
print_status "Timestamp: $TIMESTAMP"
print_status "Output directory: $OUTPUT_DIR"
print_status "Compression: $COMPRESS"

# Build the command
CMD="node $PRISMA_DUMP_SCRIPT --output-dir \"$OUTPUT_DIR\""

if [ "$COMPRESS" = true ]; then
    CMD="$CMD --compress"
fi

if [ -n "$COLLECTIONS" ]; then
    CMD="$CMD --collections \"$COLLECTIONS\""
fi

if [ -n "$EXCLUDE" ]; then
    CMD="$CMD --exclude \"$EXCLUDE\""
fi

# Change to web-app directory and run the dump
print_status "Changing to web-app directory: $WEB_APP_DIR"
cd "$WEB_APP_DIR"

print_status "Running database dump..."
print_status "Command: $CMD"

# Execute the command
if eval $CMD; then
    print_success "Database dump completed successfully!"
    print_success "Output directory: $OUTPUT_DIR"
    
    # Show dump size
    if [ -d "$OUTPUT_DIR" ]; then
        DUMP_SIZE=$(du -sh "$OUTPUT_DIR" | cut -f1)
        print_success "Dump size: $DUMP_SIZE"
    fi
    
    # Show file count
    if [ -d "$OUTPUT_DIR" ]; then
        FILE_COUNT=$(find "$OUTPUT_DIR" -name "*.json*" | wc -l)
        print_success "Files created: $FILE_COUNT"
    fi
    
    print_status "Dump location: $OUTPUT_DIR"
    
else
    print_error "Database dump failed!"
    exit 1
fi
