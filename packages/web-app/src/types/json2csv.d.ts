declare module 'json2csv' {
  export interface ParserOptions {
    fields?: string[];
    header?: boolean;
    quote?: string;
    transforms?: any[];
    flatten?: boolean;
    flattenSeparator?: string;
    flattenArrays?: boolean;
    unwind?: string | string[];
    unwindBlank?: boolean;
    includeEmptyRows?: boolean;
    withBOM?: boolean;
    transformsHeader?: any[];
    defaultValue?: string;
    delimiter?: string;
    eol?: string;
    encoding?: string;
    formatters?: any;
    formattersHeader?: any;
    flattenMaps?: boolean;
    flattenMapsSeparator?: string;
    flattenMapsArrays?: boolean;
    flattenMapsTransforms?: any[];
    flattenMapsTransformsHeader?: any[];
    flattenMapsTransformsBody?: any[];
    flattenMapsTransformsFooter?: any[];
    flattenMapsTransformsHeaderBody?: any[];
    flattenMapsTransformsHeaderFooter?: any[];
    flattenMapsTransformsBodyFooter?: any[];
    flattenMapsTransformsHeaderBodyFooter?: any[];
    flattenMapsTransformsHeaderBodyFooterHeader?: any[];
    flattenMapsTransformsHeaderBodyFooterBody?: any[];
    flattenMapsTransformsHeaderBodyFooterFooter?: any[];
    flattenMapsTransformsHeaderBodyFooterHeaderBody?: any[];
    flattenMapsTransformsHeaderBodyFooterHeaderFooter?: any[];
    flattenMapsTransformsHeaderBodyFooterBodyFooter?: any[];
    flattenMapsTransformsHeaderBodyFooterHeaderBodyFooter?: any[];
  }

  export class Parser {
    constructor(options?: ParserOptions);
    parse(data: any): string;
  }

  export function parse(data: any, options?: ParserOptions): string;
  export function parseAsync(data: any, options?: ParserOptions): Promise<string>;
} 