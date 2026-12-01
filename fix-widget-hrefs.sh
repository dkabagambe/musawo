#!/bin/bash
# Script to fix ListRow href patterns in widget-bodies.tsx
# Changes: href={href} to href={`${listHref}/${item.id}`} for mapped items

FILE="src/components/dashboard/widget-bodies.tsx"

echo "🔧 Fixing widget href patterns..."

# Backup original file
cp "$FILE" "${FILE}.backup"

# Fix pattern: ListRow with key={pay.id} href={href}
sed -i 's/\(ListRow key={pay\.id} href=\){href}/\1{`${listHref}\/${pay.id}`}/g' "$FILE"

# Fix pattern: ListRow with key={cls.id} href={href}  
sed -i 's/\(ListRow key={cls\.id} href=\){href}/\1{`${listHref}\/${cls.id}`}/g' "$FILE"

# Fix pattern: ListRow with key={att.id} href={href}
sed -i 's/\(ListRow key={att\.id} href=\){href}/\1{`${listHref}\/${att.id}`}/g' "$FILE"

# Fix pattern: ListRow with key={app.id} href={href}
sed -i 's/\(ListRow key={app\.id} href=\){href}/\1{`${listHref}\/${app.id}`}/g' "$FILE"

# Fix pattern: ListRow with key={stu.id} href={href}
sed -i 's/\(ListRow key={stu\.id} href=\){href}/\1{`${listHref}\/${stu.id}`}/g' "$FILE"

# Fix pattern: ListRow with key={request.id} href={href}
sed -i 's/\(ListRow key={request\.id} href=\){href}/\1{`${listHref}\/${request.id}`}/g' "$FILE"

# Fix pattern: ListRow with key={s.id} href={href}
sed -i 's/\(ListRow key={s\.id} href=\){href}/\1{`${listHref}\/${s.id}`}/g' "$FILE"

# Fix pattern: ListRow with key={g.id} href={href}
sed -i 's/\(ListRow key={g\.id} href=\){href}/\1{`${listHref}\/${g.id}`}/g' "$FILE"

# Now rename all 'const href =' to 'const listHref =' in widget functions
sed -i 's/\(async function.*Body.*\)/\1/; /const href = fullPageHref/s/const href =/const listHref =/' "$FILE"

echo "✅ Done! Check diff to verify changes."
echo "   Backup saved to: ${FILE}.backup"
