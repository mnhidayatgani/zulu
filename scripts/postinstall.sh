#!/bin/bash

# Postinstall script to fix TensorFlow models tsconfig issue
# This creates the missing parent tsconfig that @tensorflow-models/face-detection expects

TSCONFIG_PATH="node_modules/@tensorflow-models/tsconfig.json"

if [ ! -f "$TSCONFIG_PATH" ]; then
  echo "Creating missing TensorFlow models tsconfig..."
  cat > "$TSCONFIG_PATH" << 'EOF'
{
  "compilerOptions": {
    "target": "ES2017",
    "module": "commonjs",
    "lib": ["ES2017"],
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "outDir": "./dist",
    "rootDir": ".",
    "composite": true,
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "moduleResolution": "node",
    "resolveJsonModule": true
  },
  "exclude": ["node_modules", "dist"]
}
EOF
  echo "✓ TensorFlow models tsconfig created"
else
  echo "✓ TensorFlow models tsconfig already exists"
fi
