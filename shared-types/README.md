# Stash Shared Types

This package contains TypeScript type definitions shared between the React UI frontend and Firebase Functions backend.

## Purpose

- **Single Source of Truth**: All data model types are defined once
- **Consistency**: Both frontend and backend use identical type definitions
- **Maintainability**: Changes to types only need to be made in one place
- **Type Safety**: Full TypeScript support across the entire stack

## Structure

```
shared-types/
├── src/
│   └── index.ts       # Main exports
├── dist/              # Compiled JavaScript and type definitions
├── package.json
├── tsconfig.json
└── README.md
```

## Usage

### In React UI (`react-ui/`)

```typescript
// Import shared types
import { Photo, UserMessage, ContentReport } from '@stash/shared-types';

// Use in components
interface Props {
  photo: Photo;
  onReport: (contentReport: ContentReport) => void;
}
```

### In Firebase Functions (`functions/`)

```typescript
// Import shared types
import { Photo, UserMessage, ContentReport } from '@stash/shared-types';

// Use in API handlers
export const getPhoto = async (req: Request, res: Response): Promise<ApiResponse<Photo>> => {
  // Implementation
};
```

## Development Workflow

### Making Changes

1. **Edit Types**: Modify files in `src/` directory
2. **Build**: Run `npm run build` to compile
3. **Test**: Changes are automatically available to both projects

### Building

```bash
# Build once
npm run build

# Build and watch for changes
npm run build:watch

# Clean build artifacts
npm run clean
```

### Installing in Projects

The shared types are installed as a local file dependency:

```json
// In react-ui/package.json and functions/package.json
{
  "dependencies": {
    "@sinner/shared-types": "file:../shared-types"
  }
}
```

After making changes to shared types:

```bash
# In react-ui/ or functions/
npm install  # Reinstalls the updated package
```

## Type Safety Benefits

1. **Compile-Time Validation**: TypeScript catches type mismatches between frontend and backend
2. **IDE Support**: Full IntelliSense and autocomplete for all shared types
3. **Refactoring Safety**: Renaming fields updates both projects automatically
4. **Documentation**: Types serve as living documentation of the data model

## Version Management

The shared types package includes a version constant:

```typescript
import { SHARED_TYPES_VERSION } from '@sinner/shared-types';
console.log('Using shared types version:', SHARED_TYPES_VERSION);
```

## Adding New Types

1. Add the type definition to the appropriate file in `src/`
2. Export it from `src/index.ts` if needed
3. Build the package: `npm run build`
4. The type is now available in both projects

## Best Practices

1. **Keep It Pure**: Only include types, no implementation logic
2. **Environment Agnostic**: Types should work in both browser and Node.js
3. **Documentation**: Add comments for complex types
4. **Backwards Compatibility**: Consider migration path when changing existing types

## Troubleshooting

### Type Not Found
- Ensure you've run `npm run build` in shared-types
- Check that the type is exported from the appropriate module
- Verify the import path is correct

### Changes Not Reflected
- Run `npm install` in the consuming project to get the latest version
- Clear any TypeScript caches if needed
- Restart your development server/TypeScript service

### Build Errors
- Check `tsconfig.json` settings for compatibility
- Ensure all dependencies are properly typed
- Verify no circular dependencies exist