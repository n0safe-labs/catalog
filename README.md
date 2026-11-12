# catalog

The listing of the products of the n0safe-labs organisation. Each product is one file, `products/<name>.json`, that says where
its repository is and where it belongs in the local workspace:

```json
{ "name": "deployer", "category": "internal", "repo": "n0safe-labs/deployer", "branch": "main", "description": "..." }
```

The [`workspace`](https://github.com/n0safe-labs/workspace) CLI reads this repository to install or remove products:

```bash
bun run ws products list
bun run ws products add deployer        # clones into products/internal/deployer and installs it
bun run ws products remove deployer     # refuses if there is unpushed work, unless --force
```

To list a new product: add `products/<name>.json` in a pull request. `scripts/validate.ts` (run by CI) checks the fields. A
product repository does not need to know about this listing, and the listing does not depend on any product's contents.
