import { sep } from 'node:path';
import ts from 'typescript';

export interface Rollup {
  /** One block per exported name: its declaration, or the re-export of a name another package owns. */
  readonly exported: readonly string[];
  /** Package-local declarations the exported ones need but the entry does not export. */
  readonly referenced: readonly string[];
}

const options: ts.CompilerOptions = {
  noEmit: true,
  skipLibCheck: true,
  types: [],
  noLib: true,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  target: ts.ScriptTarget.ESNext,
};

/** The top-level statement a declaration belongs to (a variable declaration lives two levels down). */
function statementOf(node: ts.Node): ts.Statement {
  let current = node;
  while (current.parent && !ts.isSourceFile(current.parent)) current = current.parent;
  if (!ts.isStatement(current)) throw new Error('Declaration outside a statement');
  return current;
}

function text(statement: ts.Statement): string {
  return statement.getFullText(statement.getSourceFile()).trim();
}

function reexport(alias: ts.Symbol): string | undefined {
  const specifier = alias.declarations?.[0];
  if (!specifier || !ts.isExportSpecifier(specifier)) return undefined;
  const declaration = specifier.parent.parent;
  const from = declaration.moduleSpecifier;
  if (!from || !ts.isStringLiteral(from)) return undefined;
  const type = declaration.isTypeOnly || specifier.isTypeOnly ? 'type ' : '';
  return `export ${type}{ ${specifier.name.text} } from '${from.text}';`;
}

function resolved(checker: ts.TypeChecker, symbol: ts.Symbol | undefined): ts.Symbol | undefined {
  return symbol && symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
}

interface Context {
  readonly checker: ts.TypeChecker;
  readonly local: (node: ts.Node) => boolean;
}

function exportedStatements(
  { checker, local }: Context,
  module: ts.Symbol,
  entry: string,
): { statements: Map<ts.Statement, string>; outside: string[] } {
  const statements = new Map<ts.Statement, string>();
  const outside: string[] = [];
  const symbols = checker
    .getExportsOfModule(module)
    .toSorted((a, b) => a.name.localeCompare(b.name));
  for (const symbol of symbols) {
    const declarations = resolved(checker, symbol)?.declarations ?? [];
    if (declarations.length === 0) throw new Error(`Unresolved export ${symbol.name} in ${entry}`);
    if (!declarations.every(local)) {
      outside.push(reexport(symbol) ?? `// ${symbol.name}: declared by another package`);
      continue;
    }
    for (const declaration of declarations) {
      const statement = statementOf(declaration);
      statements.set(statement, text(statement));
    }
  }
  return { statements, outside };
}

function referencedStatements(
  { checker, local }: Context,
  exported: ReadonlyMap<ts.Statement, string>,
): Map<ts.Statement, string> {
  const referenced = new Map<ts.Statement, string>();
  const pending = [...exported.keys()];
  const reached = (own: ts.Statement, node: ts.Identifier): void => {
    const target = resolved(checker, checker.getSymbolAtLocation(node));
    for (const declaration of target?.declarations ?? []) {
      if (!local(declaration) || ts.isSourceFile(declaration)) continue;
      const statement = statementOf(declaration);
      const known = statement === own || exported.has(statement) || referenced.has(statement);
      if (known || ts.isImportDeclaration(statement)) continue;
      referenced.set(statement, text(statement));
      pending.push(statement);
    }
  };
  const visit =
    (own: ts.Statement) =>
    (node: ts.Node): void => {
      if (ts.isIdentifier(node)) reached(own, node);
      ts.forEachChild(node, visit(own));
    };
  for (let statement = pending.shift(); statement; statement = pending.shift())
    ts.forEachChild(statement, visit(statement));
  return referenced;
}

const inSourceOrder = (a: ts.Statement, b: ts.Statement): number =>
  a.getSourceFile().fileName.localeCompare(b.getSourceFile().fileName) || a.pos - b.pos;

const ordered = (statements: ReadonlyMap<ts.Statement, string>): string[] =>
  [...statements.keys()]
    .toSorted(inSourceOrder)
    .map((statement) => statements.get(statement) ?? '');

/**
 * What an entry declaration file makes public: its exported declarations, plus the package-local
 * declarations they refer to. Files and statements nobody can reach through the entry are left out.
 */
export function rollup(packageRoot: string, entry: string): Rollup {
  const program = ts.createProgram([entry], options);
  const checker = program.getTypeChecker();
  const file = program.getSourceFile(entry);
  const module = file && checker.getSymbolAtLocation(file);
  if (!module) throw new Error(`Cannot read the declarations of ${entry}`);
  const local = (node: ts.Node): boolean => {
    const name = node.getSourceFile().fileName;
    return name.startsWith(`${packageRoot}${sep}`) && !name.includes(`${sep}node_modules${sep}`);
  };
  const context = { checker, local };
  const { statements, outside } = exportedStatements(context, module, entry);
  return {
    exported: [...outside, ...ordered(statements)],
    referenced: ordered(referencedStatements(context, statements)),
  };
}
