import { NextResponse } from 'next/server';

/**
 * OpenAPI/Swagger Documentation Generator
 * Automatically generates comprehensive API documentation
 */

const openApiSpec = {
  openapi: '3.0.0',
  info: {
    title: 'TruDat API',
    description: 'Comprehensive polling and community engagement platform API',
    version: '2.0.0',
    contact: {
      name: 'TruDat Support',
      email: 'support@trudat.com'
    },
    license: {
      name: 'Proprietary',
      url: 'https://trudat.com/license'
    }
  },
  servers: [
    {
      url: 'https://api.trudat.com',
      description: 'Production server'
    },
    {
      url: 'http://localhost:3000',
      description: 'Development server'
    }
  ],
  security: [
    {
      bearerAuth: []
    }
  ],
  paths: {
    // Authentication Endpoints
    '/api/auth/signin': {
      post: {
        summary: 'User Sign In',
        description: 'Authenticate user with email/password or OAuth',
        tags: ['Authentication'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  email: {
                    type: 'string',
                    format: 'email',
                    description: 'User email address'
                  },
                  password: {
                    type: 'string',
                    minLength: 8,
                    description: 'User password'
                  },
                  provider: {
                    type: 'string',
                    enum: ['credentials', 'google', 'github'],
                    description: 'Authentication provider'
                  }
                },
                required: ['email', 'password']
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Authentication successful',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    user: {
                      $ref: '#/components/schemas/User'
                    },
                    session: {
                      $ref: '#/components/schemas/Session'
                    }
                  }
                }
              }
            }
          },
          '401': {
            description: 'Authentication failed',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Error'
                }
              }
            }
          }
        }
      }
    },
    '/api/auth/signup': {
      post: {
        summary: 'User Registration',
        description: 'Register a new user account',
        tags: ['Authentication'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  email: {
                    type: 'string',
                    format: 'email'
                  },
                  password: {
                    type: 'string',
                    minLength: 8
                  },
                  username: {
                    type: 'string',
                    minLength: 3,
                    maxLength: 30
                  },
                  phone: {
                    type: 'string',
                    pattern: '^\\+?[1-9]\\d{1,14}$'
                  }
                },
                required: ['email', 'password', 'username']
              }
            }
          }
        },
        responses: {
          '201': {
            description: 'User created successfully',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/User'
                }
              }
            }
          },
          '400': {
            description: 'Validation error',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Error'
                }
              }
            }
          }
        }
      }
    },

    // Poll Endpoints
    '/api/polls': {
      get: {
        summary: 'Get All Polls',
        description: 'Retrieve paginated list of polls',
        tags: ['Polls'],
        parameters: [
          {
            name: 'page',
            in: 'query',
            schema: {
              type: 'integer',
              minimum: 1,
              default: 1
            },
            description: 'Page number'
          },
          {
            name: 'limit',
            in: 'query',
            schema: {
              type: 'integer',
              minimum: 1,
              maximum: 100,
              default: 20
            },
            description: 'Items per page'
          },
          {
            name: 'category',
            in: 'query',
            schema: {
              type: 'string'
            },
            description: 'Filter by category'
          },
          {
            name: 'status',
            in: 'query',
            schema: {
              type: 'string',
              enum: ['active', 'ended', 'draft']
            },
            description: 'Filter by poll status'
          }
        ],
        responses: {
          '200': {
            description: 'Polls retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    polls: {
                      type: 'array',
                      items: {
                        $ref: '#/components/schemas/Poll'
                      }
                    },
                    pagination: {
                      $ref: '#/components/schemas/Pagination'
                    }
                  }
                }
              }
            }
          }
        }
      },
      post: {
        summary: 'Create New Poll',
        description: 'Create a new poll (requires authentication)',
        tags: ['Polls'],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  title: {
                    type: 'string',
                    minLength: 5,
                    maxLength: 200
                  },
                  description: {
                    type: 'string',
                    maxLength: 1000
                  },
                  options: {
                    type: 'array',
                    items: {
                      type: 'string',
                      minLength: 1,
                      maxLength: 100
                    },
                    minItems: 2,
                    maxItems: 10
                  },
                  category: {
                    type: 'string'
                  },
                  isAnonymous: {
                    type: 'boolean',
                    default: false
                  },
                  endDate: {
                    type: 'string',
                    format: 'date-time'
                  },
                  allowMultipleVotes: {
                    type: 'boolean',
                    default: true
                  }
                },
                required: ['title', 'options']
              }
            }
          }
        },
        responses: {
          '201': {
            description: 'Poll created successfully',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Poll'
                }
              }
            }
          },
          '401': {
            description: 'Unauthorized',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Error'
                }
              }
            }
          }
        }
      }
    },
    '/api/polls/{pollNumber}': {
      get: {
        summary: 'Get Poll by Number',
        description: 'Retrieve a specific poll by its secure hash',
        tags: ['Polls'],
        parameters: [
          {
            name: 'pollNumber',
            in: 'path',
            required: true,
            schema: {
              type: 'string'
            },
            description: 'Poll secure hash'
          }
        ],
        responses: {
          '200': {
            description: 'Poll retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Poll'
                }
              }
            }
          },
          '404': {
            description: 'Poll not found',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Error'
                }
              }
            }
          }
        }
      }
    },

    // Voting Endpoints
    '/api/polls/{pollNumber}/vote': {
      post: {
        summary: 'Submit Vote',
        description: 'Submit a vote for a poll (mobile app only, requires GPS)',
        tags: ['Voting'],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'pollNumber',
            in: 'path',
            required: true,
            schema: {
              type: 'string'
            }
          }
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  optionId: {
                    type: 'string',
                    description: 'Selected option ID'
                  },
                  latitude: {
                    type: 'number',
                    minimum: -90,
                    maximum: 90,
                    description: 'GPS latitude'
                  },
                  longitude: {
                    type: 'number',
                    minimum: -180,
                    maximum: 180,
                    description: 'GPS longitude'
                  },
                  demographics: {
                    type: 'object',
                    properties: {
                      age: {
                        type: 'integer',
                        minimum: 13,
                        maximum: 120
                      },
                      gender: {
                        type: 'string',
                        enum: ['male', 'female', 'other']
                      },
                      ethnicity: {
                        type: 'string'
                      }
                    }
                  }
                },
                required: ['optionId', 'latitude', 'longitude']
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Vote submitted successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: {
                      type: 'boolean'
                    },
                    voteId: {
                      type: 'string'
                    },
                    message: {
                      type: 'string'
                    }
                  }
                }
              }
            }
          },
          '400': {
            description: 'Invalid vote data',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Error'
                }
              }
            }
          },
          '403': {
            description: 'Voting not allowed (web app)',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Error'
                }
              }
            }
          }
        }
      }
    },

    // Analytics Endpoints
    '/api/analytics/poll/{pollNumber}': {
      get: {
        summary: 'Get Poll Analytics',
        description: 'Retrieve comprehensive analytics for a poll',
        tags: ['Analytics'],
        parameters: [
          {
            name: 'pollNumber',
            in: 'path',
            required: true,
            schema: {
              type: 'string'
            }
          },
          {
            name: 'markerId',
            in: 'query',
            schema: {
              type: 'string'
            },
            description: 'Optional marker ID for historical data'
          }
        ],
        responses: {
          '200': {
            description: 'Analytics retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/PollAnalytics'
                }
              }
            }
          }
        }
      }
    },

    // Admin Endpoints
    '/api/admin/users': {
      get: {
        summary: 'Get All Users (Admin)',
        description: 'Retrieve all users (admin only)',
        tags: ['Admin'],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'page',
            in: 'query',
            schema: {
              type: 'integer',
              minimum: 1,
              default: 1
            }
          },
          {
            name: 'limit',
            in: 'query',
            schema: {
              type: 'integer',
              minimum: 1,
              maximum: 100,
              default: 20
            }
          }
        ],
        responses: {
          '200': {
            description: 'Users retrieved successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    users: {
                      type: 'array',
                      items: {
                        $ref: '#/components/schemas/User'
                      }
                    },
                    pagination: {
                      $ref: '#/components/schemas/Pagination'
                    }
                  }
                }
              }
            }
          },
          '403': {
            description: 'Admin access required',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Error'
                }
              }
            }
          }
        }
      }
    },

    // Health Check
    '/api/health': {
      get: {
        summary: 'Health Check',
        description: 'Check API health and status',
        tags: ['System'],
        responses: {
          '200': {
            description: 'API is healthy',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: {
                      type: 'string',
                      enum: ['healthy', 'degraded', 'unhealthy']
                    },
                    timestamp: {
                      type: 'string',
                      format: 'date-time'
                    },
                    version: {
                      type: 'string'
                    },
                    database: {
                      type: 'object',
                      properties: {
                        status: {
                          type: 'string'
                        },
                        responseTime: {
                          type: 'number'
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            format: 'uuid'
          },
          email: {
            type: 'string',
            format: 'email'
          },
          username: {
            type: 'string'
          },
          emailVerified: {
            type: 'boolean'
          },
          phoneVerified: {
            type: 'boolean'
          },
          role: {
            type: 'string',
            enum: ['user', 'admin', 'police_admin']
          },
          createdAt: {
            type: 'string',
            format: 'date-time'
          },
          updatedAt: {
            type: 'string',
            format: 'date-time'
          }
        }
      },
      Poll: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            format: 'uuid'
          },
          pollNumber: {
            type: 'string',
            description: 'Secure hash for public access'
          },
          title: {
            type: 'string'
          },
          description: {
            type: 'string'
          },
          options: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: {
                  type: 'string'
                },
                text: {
                  type: 'string'
                },
                votes: {
                  type: 'integer'
                }
              }
            }
          },
          category: {
            type: 'string'
          },
          isAnonymous: {
            type: 'boolean'
          },
          status: {
            type: 'string',
            enum: ['active', 'ended', 'draft']
          },
          totalVotes: {
            type: 'integer'
          },
          createdAt: {
            type: 'string',
            format: 'date-time'
          },
          endDate: {
            type: 'string',
            format: 'date-time'
          }
        }
      },
      PollAnalytics: {
        type: 'object',
        properties: {
          pollNumber: {
            type: 'string'
          },
          totalVotes: {
            type: 'integer'
          },
          options: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                optionId: {
                  type: 'string'
                },
                votes: {
                  type: 'integer'
                },
                percentage: {
                  type: 'number'
                },
                genderBreakdown: {
                  type: 'object',
                  properties: {
                    male: {
                      type: 'integer'
                    },
                    female: {
                      type: 'integer'
                    },
                    other: {
                      type: 'integer'
                    }
                  }
                }
              }
            }
          },
          markers: {
            type: 'array',
            items: {
              $ref: '#/components/schemas/Marker'
            }
          },
          demographics: {
            type: 'object',
            properties: {
              ageGroups: {
                type: 'object'
              },
              genderDistribution: {
                type: 'object'
              },
              ethnicityDistribution: {
                type: 'object'
              }
            }
          }
        }
      },
      Marker: {
        type: 'object',
        properties: {
          id: {
            type: 'string'
          },
          label: {
            type: 'string'
          },
          date: {
            type: 'string',
            format: 'date-time'
          },
          eventType: {
            type: 'string',
            enum: ['poll_created', 'today', 'yesterday', 'milestone', 'high_volatility']
          },
          analytics: {
            type: 'object'
          }
        }
      },
      Session: {
        type: 'object',
        properties: {
          id: {
            type: 'string'
          },
          userId: {
            type: 'string'
          },
          expires: {
            type: 'string',
            format: 'date-time'
          }
        }
      },
      Pagination: {
        type: 'object',
        properties: {
          page: {
            type: 'integer'
          },
          limit: {
            type: 'integer'
          },
          total: {
            type: 'integer'
          },
          totalPages: {
            type: 'integer'
          },
          hasNext: {
            type: 'boolean'
          },
          hasPrev: {
            type: 'boolean'
          }
        }
      },
      Error: {
        type: 'object',
        properties: {
          error: {
            type: 'string'
          },
          message: {
            type: 'string'
          },
          statusCode: {
            type: 'integer'
          },
          timestamp: {
            type: 'string',
            format: 'date-time'
          }
        }
      }
    }
  },
  tags: [
    {
      name: 'Authentication',
      description: 'User authentication and authorization endpoints'
    },
    {
      name: 'Polls',
      description: 'Poll creation, retrieval, and management'
    },
    {
      name: 'Voting',
      description: 'Vote submission and management (mobile app only)'
    },
    {
      name: 'Analytics',
      description: 'Poll analytics and data visualization'
    },
    {
      name: 'Admin',
      description: 'Administrative functions and user management'
    },
    {
      name: 'System',
      description: 'System health and status endpoints'
    }
  ]
};

export async function GET() {
  return NextResponse.json(openApiSpec, {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=3600'
    }
  });
}
