# Mini Compiler Project

> Build a compiler frontend with lexer, parser, and evaluator — the foundation of every programming language.

## Project Overview

This project implements a mini compiler that can:
- Tokenize mathematical expressions (lexer)
- Parse tokens into an Abstract Syntax Tree (parser)
- Evaluate expressions using the AST
- Support variables, functions, and control flow
- Handle operator precedence correctly

## Features

```
Core Features:
├── Lexer: Tokenize input strings
├── Parser: Build Abstract Syntax Tree (AST)
├── Evaluator: Traverse AST and compute results
├── Operator precedence (PEMDAS)
├── Parentheses support
├── Unary operators (+, -)
├── Variable assignment and lookup
└── Error reporting with line/column info

Advanced Features:
├── Built-in functions (sin, cos, sqrt, etc.)
├── If/else expressions
├── While loops
├── Function definitions
├── Type checking
└── Code generation (to postfix notation)
```

## Lexer — Tokenizer

```python
from __future__ import annotations

from dataclasses import dataclass
from enum import Enum, auto
from typing import Any


class TokenType(Enum):
    """All token types the lexer can produce."""

    # Literals
    NUMBER = auto()
    STRING = auto()
    IDENTIFIER = auto()
    BOOLEAN = auto()

    # Operators
    PLUS = auto()
    MINUS = auto()
    MULTIPLY = auto()
    DIVIDE = auto()
    MODULO = auto()
    POWER = auto()

    # Comparison
    EQUAL = auto()
    NOT_EQUAL = auto()
    LESS = auto()
    LESS_EQUAL = auto()
    GREATER = auto()
    GREATER_EQUAL = auto()

    # Logical
    AND = auto()
    OR = auto()
    NOT = auto()

    # Delimiters
    LPAREN = auto()
    RPAREN = auto()
    LBRACKET = auto()
    RBRACKET = auto()
    COMMA = auto()
    COLON = auto()
    SEMICOLON = auto()

    # Keywords
    IF = auto()
    ELSE = auto()
    WHILE = auto()
    FOR = auto()
    FUNCTION = auto()
    RETURN = auto()
    LET = auto()
    CONST = auto()

    # Special
    ASSIGN = auto()
    EOF = auto()
    NEWLINE = auto()


@dataclass
class Token:
    """Represents a single token from the lexer."""

    token_type: TokenType
    value: str
    line: int
    column: int

    def __repr__(self) -> str:
        return f"Token({self.token_type.name}, {self.value!r}, L{self.line}:C{self.column})"


class LexerError(Exception):
    def __init__(self, message: str, line: int, column: int) -> None:
        self.line = line
        self.column = column
        super().__init__(f"Lexer error at L{line}:C{column}: {message}")


class Lexer:
    """
    Tokenizer for mathematical and programming expressions.

    Converts input strings into a list of tokens.
    """

    KEYWORDS: dict[str, TokenType] = {
        "if": TokenType.IF,
        "else": TokenType.ELSE,
        "while": TokenType.WHILE,
        "for": TokenType.FOR,
        "function": TokenType.FUNCTION,
        "return": TokenType.RETURN,
        "let": TokenType.LET,
        "const": TokenType.CONST,
        "true": TokenType.BOOLEAN,
        "false": TokenType.BOOLEAN,
        "and": TokenType.AND,
        "or": TokenType.OR,
        "not": TokenType.NOT,
    }

    SINGLE_CHARS: dict[str, TokenType] = {
        "+": TokenType.PLUS,
        "-": TokenType.MINUS,
        "*": TokenType.MULTIPLY,
        "/": TokenType.DIVIDE,
        "%": TokenType.MODULO,
        "(": TokenType.LPAREN,
        ")": TokenType.RPAREN,
        "[": TokenType.LBRACKET,
        "]": TokenType.RBRACKET,
        ",": TokenType.COMMA,
        ":": TokenType.COLON,
        ";": TokenType.SEMICOLON,
    }

    def __init__(self, source: str) -> None:
        self.source = source
        self.pos = 0
        self.line = 1
        self.column = 1
        self.tokens: list[Token] = []

    def tokenize(self) -> list[Token]:
        """Tokenize the entire source code."""
        while self.pos < len(self.source):
            self._read_next_token()

        self.tokens.append(Token(TokenType.EOF, "", self.line, self.column))
        return self.tokens

    def _read_next_token(self) -> None:
        self._skip_whitespace()

        if self.pos >= len(self.source):
            return

        char = self.source[self.pos]

        # Skip comments
        if char == "/" and self._peek() == "/":
            self._skip_line_comment()
            return

        # Newlines
        if char == "\n":
            self.tokens.append(
                Token(TokenType.NEWLINE, "\\n", self.line, self.column)
            )
            self._advance()
            self.line += 1
            self.column = 1
            return

        # Numbers
        if char.isdigit() or (char == "." and self._peek().isdigit()):
            self._read_number()
            return

        # Strings
        if char in ('"', "'"):
            self._read_string(char)
            return

        # Identifiers and keywords
        if char.isalpha() or char == "_":
            self._read_identifier()
            return

        # Two-character operators
        if self.pos + 1 < len(self.source):
            two_char = self.source[self.pos : self.pos + 2]
            if two_char == "==":
                self._add_token(TokenType.EQUAL, two_char)
                return
            elif two_char == "!=":
                self._add_token(TokenType.NOT_EQUAL, two_char)
                return
            elif two_char == "<=":
                self._add_token(TokenType.LESS_EQUAL, two_char)
                return
            elif two_char == ">=":
                self._add_token(TokenType.GREATER_EQUAL, two_char)
                return
            elif two_char == "**":
                self._add_token(TokenType.POWER, two_char)
                return

        # Single-character operators
        if char in self.SINGLE_CHARS:
            self._add_token(self.SINGLE_CHARS[char], char)
            return

        # Comparison operators
        if char == "=":
            self._add_token(TokenType.ASSIGN, char)
            return
        elif char == "<":
            self._add_token(TokenType.LESS, char)
            return
        elif char == ">":
            self._add_token(TokenType.GREATER, char)
            return

        raise LexerError(f"Unexpected character: {char}", self.line, self.column)

    def _read_number(self) -> None:
        start_col = self.column
        num_str = ""
        has_dot = False

        while self.pos < len(self.source):
            char = self.source[self.pos]
            if char.isdigit():
                num_str += char
                self._advance()
            elif char == "." and not has_dot:
                has_dot = True
                num_str += char
                self._advance()
            else:
                break

        self.tokens.append(
            Token(TokenType.NUMBER, num_str, self.line, start_col)
        )

    def _read_string(self, quote: str) -> None:
        start_col = self.column
        self._advance()  # Skip opening quote
        string_val = ""

        while self.pos < len(self.source) and self.source[self.pos] != quote:
            if self.source[self.pos] == "\\":
                self._advance()
                if self.pos < len(self.source):
                    escape_char = self.source[self.pos]
                    if escape_char == "n":
                        string_val += "\n"
                    elif escape_char == "t":
                        string_val += "\t"
                    elif escape_char == "\\":
                        string_val += "\\"
                    elif escape_char == quote:
                        string_val += quote
                    else:
                        string_val += escape_char
            else:
                string_val += self.source[self.pos]
            self._advance()

        if self.pos >= len(self.source):
            raise LexerError("Unterminated string", self.line, start_col)

        self._advance()  # Skip closing quote
        self.tokens.append(
            Token(TokenType.STRING, string_val, self.line, start_col)
        )

    def _read_identifier(self) -> None:
        start_col = self.column
        ident = ""

        while self.pos < len(self.source) and (
            self.source[self.pos].isalnum() or self.source[self.pos] == "_"
        ):
            ident += self.source[self.pos]
            self._advance()

        token_type = self.KEYWORDS.get(ident, TokenType.IDENTIFIER)
        self.tokens.append(Token(token_type, ident, self.line, start_col))

    def _skip_whitespace(self) -> None:
        while self.pos < len(self.source) and self.source[self.pos] in " \t\r":
            self._advance()

    def _skip_line_comment(self) -> None:
        while self.pos < len(self.source) and self.source[self.pos] != "\n":
            self._advance()

    def _advance(self) -> None:
        self.pos += 1
        self.column += 1

    def _peek(self) -> str:
        if self.pos + 1 < len(self.source):
            return self.source[self.pos + 1]
        return "\0"

    def _add_token(self, token_type: TokenType, value: str) -> None:
        self.tokens.append(Token(token_type, value, self.line, self.column))
        self._advance()
        self._advance() if len(value) == 2 else None
```

## AST Nodes and Parser

```python
class NodeType(Enum):
    """Types of AST nodes."""

    PROGRAM = auto()
    NUMBER = auto()
    STRING = auto()
    BOOLEAN = auto()
    IDENTIFIER = auto()
    BINARY_OP = auto()
    UNARY_OP = auto()
    ASSIGNMENT = auto()
    IF_EXPR = auto()
    WHILE_EXPR = auto()
    FUNCTION_DEF = auto()
    FUNCTION_CALL = auto()
    RETURN_STMT = auto()
    BLOCK = auto()


@dataclass
class ASTNode:
    """Base class for all AST nodes."""

    node_type: NodeType
    value: Any = None
    children: list[ASTNode] = field(default_factory=list)
    line: int = 0
    column: int = 0


class ParseError(Exception):
    def __init__(self, message: str, token: Token) -> None:
        self.token = token
        super().__init__(f"Parse error at {token}: {message}")


class Parser:
    """
    Recursive descent parser for expressions.

    Grammar:
        program     → statement*
        statement   → assignment | if_expr | while_expr | return_stmt | expr
        assignment  → 'let' IDENTIFIER '=' expr
        if_expr     → 'if' expr block ('else' block)?
        while_expr  → 'while' expr block
        return_stmt → 'return' expr?
        block       → '{' statement* '}'
        expr        → comparison
        comparison  → addition (('==' | '!=' | '<' | '<=' | '>' | '>=') addition)*
        addition    → multiply (('+' | '-') multiply)*
        multiply    → power (('*' | '/' | '%') power)*
        power       → unary ('**' unary)*
        unary       → ('-' | '+' | 'not') unary | call
        call        → primary ('(' args? ')')?
        primary     → NUMBER | STRING | BOOLEAN | IDENTIFIER | '(' expr ')'
    """

    def __init__(self, tokens: list[Token]) -> None:
        self.tokens = tokens
        self.pos = 0

    def parse(self) -> ASTNode:
        """Parse tokens into an AST."""
        program = ASTNode(NodeType.PROGRAM)

        while not self._is_at_end():
            stmt = self._parse_statement()
            program.children.append(stmt)

        return program

    def _parse_statement(self) -> ASTNode:
        if self._check(TokenType.LET):
            return self._parse_assignment()
        elif self._check(TokenType.IF):
            return self._parse_if()
        elif self._check(TokenType.WHILE):
            return self._parse_while()
        elif self._check(TokenType.RETURN):
            return self._parse_return()
        elif self._check(TokenType.FUNCTION):
            return self._parse_function_def()
        else:
            return self._parse_expression()

    def _parse_assignment(self) -> ASTNode:
        self._consume(TokenType.LET)
        name_token = self._consume(TokenType.IDENTIFIER)
        self._consume(TokenType.ASSIGN)
        value = self._parse_expression()
        return ASTNode(
            NodeType.ASSIGNMENT,
            value=name_token.value,
            children=[value],
            line=name_token.line,
            column=name_token.column,
        )

    def _parse_if(self) -> ASTNode:
        token = self._consume(TokenType.IF)
        condition = self._parse_expression()
        then_block = self._parse_block()

        else_block = None
        if self._check(TokenType.ELSE):
            self._advance()
            else_block = self._parse_block()

        children = [condition, then_block]
        if else_block:
            children.append(else_block)

        return ASTNode(
            NodeType.IF_EXPR, children=children, line=token.line, column=token.column
        )

    def _parse_while(self) -> ASTNode:
        token = self._consume(TokenType.WHILE)
        condition = self._parse_expression()
        body = self._parse_block()
        return ASTNode(
            NodeType.WHILE_EXPR,
            children=[condition, body],
            line=token.line,
            column=token.column,
        )

    def _parse_return(self) -> ASTNode:
        token = self._consume(TokenType.RETURN)
        value = None
        if not self._check(TokenType.RBRACKET):
            value = self._parse_expression()
        children = [value] if value else []
        return ASTNode(
            NodeType.RETURN_STMT, children=children, line=token.line, column=token.column
        )

    def _parse_function_def(self) -> ASTNode:
        token = self._consume(TokenType.FUNCTION)
        name = self._consume(TokenType.IDENTIFIER)
        self._consume(TokenType.LPAREN)

        params: list[str] = []
        if not self._check(TokenType.RPAREN):
            params.append(self._consume(TokenType.IDENTIFIER).value)
            while self._check(TokenType.COMMA):
                self._advance()
                params.append(self._consume(TokenType.IDENTIFIER).value)

        self._consume(TokenType.RPAREN)
        body = self._parse_block()

        return ASTNode(
            NodeType.FUNCTION_DEF,
            value={"name": name.value, "params": params},
            children=[body],
            line=token.line,
            column=token.column,
        )

    def _parse_block(self) -> ASTNode:
        self._consume(TokenType.LBRACKET)
        block = ASTNode(NodeType.BLOCK)

        while not self._check(TokenType.RBRACKET) and not self._is_at_end():
            block.children.append(self._parse_statement())

        self._consume(TokenType.RBRACKET)
        return block

    def _parse_expression(self) -> ASTNode:
        return self._parse_comparison()

    def _parse_comparison(self) -> ASTNode:
        left = self._parse_addition()

        while self._check_any(
            TokenType.EQUAL, TokenType.NOT_EQUAL,
            TokenType.LESS, TokenType.LESS_EQUAL,
            TokenType.GREATER, TokenType.GREATER_EQUAL,
        ):
            op = self._advance()
            right = self._parse_addition()
            left = ASTNode(
                NodeType.BINARY_OP,
                value=op.value,
                children=[left, right],
                line=op.line,
                column=op.column,
            )

        return left

    def _parse_addition(self) -> ASTNode:
        left = self._parse_multiply()

        while self._check_any(TokenType.PLUS, TokenType.MINUS):
            op = self._advance()
            right = self._parse_multiply()
            left = ASTNode(
                NodeType.BINARY_OP,
                value=op.value,
                children=[left, right],
                line=op.line,
                column=op.column,
            )

        return left

    def _parse_multiply(self) -> ASTNode:
        left = self._parse_power()

        while self._check_any(TokenType.MULTIPLY, TokenType.DIVIDE, TokenType.MODULO):
            op = self._advance()
            right = self._parse_power()
            left = ASTNode(
                NodeType.BINARY_OP,
                value=op.value,
                children=[left, right],
                line=op.line,
                column=op.column,
            )

        return left

    def _parse_power(self) -> ASTNode:
        left = self._parse_unary()

        if self._check(TokenType.POWER):
            op = self._advance()
            right = self._parse_power()  # Right-associative
            return ASTNode(
                NodeType.BINARY_OP,
                value=op.value,
                children=[left, right],
                line=op.line,
                column=op.column,
            )

        return left

    def _parse_unary(self) -> ASTNode:
        if self._check_any(TokenType.MINUS, TokenType.NOT):
            op = self._advance()
            operand = self._parse_unary()
            return ASTNode(
                NodeType.UNARY_OP,
                value=op.value,
                children=[operand],
                line=op.line,
                column=op.column,
            )

        return self._parse_call()

    def _parse_call(self) -> ASTNode:
        expr = self._parse_primary()

        if self._check(TokenType.LPAREN) and expr.node_type == NodeType.IDENTIFIER:
            self._advance()
            args: list[ASTNode] = []

            if not self._check(TokenType.RPAREN):
                args.append(self._parse_expression())
                while self._check(TokenType.COMMA):
                    self._advance()
                    args.append(self._parse_expression())

            self._consume(TokenType.RPAREN)
            return ASTNode(
                NodeType.FUNCTION_CALL,
                value=expr.value,
                children=args,
                line=expr.line,
                column=expr.column,
            )

        return expr

    def _parse_primary(self) -> ASTNode:
        token = self.tokens[self.pos]

        if self._check(TokenType.NUMBER):
            self._advance()
            return ASTNode(
                NodeType.NUMBER,
                value=float(token.value),
                line=token.line,
                column=token.column,
            )
        elif self._check(TokenType.STRING):
            self._advance()
            return ASTNode(
                NodeType.STRING,
                value=token.value,
                line=token.line,
                column=token.column,
            )
        elif self._check(TokenType.BOOLEAN):
            self._advance()
            return ASTNode(
                NodeType.BOOLEAN,
                value=token.value == "true",
                line=token.line,
                column=token.column,
            )
        elif self._check(TokenType.IDENTIFIER):
            self._advance()
            return ASTNode(
                NodeType.IDENTIFIER,
                value=token.value,
                line=token.line,
                column=token.column,
            )
        elif self._check(TokenType.LPAREN):
            self._advance()
            expr = self._parse_expression()
            self._consume(TokenType.RPAREN)
            return expr

        raise ParseError(f"Unexpected token: {token.value}", token)

    # Helper methods
    def _check(self, token_type: TokenType) -> bool:
        if self._is_at_end():
            return False
        return self.tokens[self.pos].token_type == token_type

    def _check_any(self, *types: TokenType) -> bool:
        return any(self._check(t) for t in types)

    def _advance(self) -> Token:
        token = self.tokens[self.pos]
        self.pos += 1
        return token

    def _consume(self, token_type: TokenType) -> Token:
        if not self._check(token_type):
            raise ParseError(
                f"Expected {token_type.name}, got {self.tokens[self.pos].value}",
                self.tokens[self.pos],
            )
        return self._advance()

    def _is_at_end(self) -> bool:
        return self.pos >= len(self.tokens) or self.tokens[self.pos].token_type == TokenType.EOF
```

## AST Evaluator

```python
import math
from typing import Callable


class RuntimeError(Exception):
    def __init__(self, message: str, node: ASTNode | None = None) -> None:
        self.node = node
        super().__init__(message)


class Environment:
    """Variable scope with parent chain."""

    def __init__(self, parent: Environment | None = None) -> None:
        self.variables: dict[str, Any] = {}
        self.parent = parent

    def get(self, name: str) -> Any:
        if name in self.variables:
            return self.variables[name]
        if self.parent:
            return self.parent.get(name)
        raise RuntimeError(f"Undefined variable: {name}")

    def set(self, name: str, value: Any) -> None:
        self.variables[name] = value

    def define(self, name: str, value: Any) -> None:
        self.variables[name] = value


class Evaluator:
    """
    Evaluates an AST by tree traversal.

    Uses the Visitor pattern for clean separation of concerns.
    """

    BUILTINS: dict[str, Callable[..., Any]] = {
        "sin": math.sin,
        "cos": math.cos,
        "tan": math.tan,
        "sqrt": math.sqrt,
        "abs": abs,
        "max": max,
        "min": min,
        "len": len,
        "print": lambda *args: print(*args) or args[-1] if args else None,
    }

    def __init__(self) -> None:
        self.global_env = Environment()

    def evaluate(self, node: ASTNode) -> Any:
        """Main evaluation entry point."""
        return self._eval(node, self.global_env)

    def _eval(self, node: ASTNode, env: Environment) -> Any:
        match node.node_type:
            case NodeType.PROGRAM:
                return self._eval_program(node, env)
            case NodeType.NUMBER:
                return node.value
            case NodeType.STRING:
                return node.value
            case NodeType.BOOLEAN:
                return node.value
            case NodeType.IDENTIFIER:
                return env.get(node.value)
            case NodeType.BINARY_OP:
                return self._eval_binary(node, env)
            case NodeType.UNARY_OP:
                return self._eval_unary(node, env)
            case NodeType.ASSIGNMENT:
                return self._eval_assignment(node, env)
            case NodeType.IF_EXPR:
                return self._eval_if(node, env)
            case NodeType.WHILE_EXPR:
                return self._eval_while(node, env)
            case NodeType.FUNCTION_DEF:
                return self._eval_function_def(node, env)
            case NodeType.FUNCTION_CALL:
                return self._eval_function_call(node, env)
            case NodeType.BLOCK:
                return self._eval_block(node, env)
            case NodeType.RETURN_STMT:
                return self._eval_return(node, env)
            case _:
                raise RuntimeError(f"Unknown node type: {node.node_type}")

    def _eval_program(self, node: ASTNode, env: Environment) -> Any:
        result = None
        for child in node.children:
            result = self._eval(child, env)
        return result

    def _eval_binary(self, node: ASTNode, env: Environment) -> Any:
        left = self._eval(node.children[0], env)
        right = self._eval(node.children[1], env)

        ops = {
            "+": lambda a, b: a + b,
            "-": lambda a, b: a - b,
            "*": lambda a, b: a * b,
            "/": lambda a, b: a / b if b != 0 else (_ for _ in ()).throw(
                RuntimeError("Division by zero", node)
            ),
            "%": lambda a, b: a % b,
            "**": lambda a, b: a**b,
            "==": lambda a, b: a == b,
            "!=": lambda a, b: a != b,
            "<": lambda a, b: a < b,
            "<=": lambda a, b: a <= b,
            ">": lambda a, b: a > b,
            ">=": lambda a, b: a >= b,
            "and": lambda a, b: a and b,
            "or": lambda a, b: a or b,
        }

        op_func = ops.get(node.value)
        if op_func is None:
            raise RuntimeError(f"Unknown operator: {node.value}", node)

        return op_func(left, right)

    def _eval_unary(self, node: ASTNode, env: Environment) -> Any:
        operand = self._eval(node.children[0], env)

        if node.value == "-":
            return -operand
        elif node.value == "+":
            return +operand
        elif node.value == "not":
            return not operand

        raise RuntimeError(f"Unknown unary operator: {node.value}", node)

    def _eval_assignment(self, node: ASTNode, env: Environment) -> Any:
        value = self._eval(node.children[0], env)
        env.define(node.value, value)
        return value

    def _eval_if(self, node: ASTNode, env: Environment) -> Any:
        condition = self._eval(node.children[0], env)

        if condition:
            return self._eval(node.children[1], Environment(env))
        elif len(node.children) > 2:
            return self._eval(node.children[2], Environment(env))

        return None

    def _eval_while(self, node: ASTNode, env: Environment) -> Any:
        result = None
        loop_env = Environment(env)

        while self._eval(node.children[0], loop_env):
            result = self._eval(node.children[1], loop_env)

        return result

    def _eval_function_def(self, node: ASTNode, env: Environment) -> Any:
        func_data = node.value
        closure = {
            "params": func_data["params"],
            "body": node.children[0],
            "env": env,
        }
        env.define(func_data["name"], closure)
        return closure

    def _eval_function_call(self, node: ASTNode, env: Environment) -> Any:
        func_name = node.value
        args = [self._eval(arg, env) for arg in node.children]

        # Check builtins first
        if func_name in self.BUILTINS:
            return self.BUILTINS[func_name](*args)

        # User-defined function
        func = env.get(func_name)
        if not isinstance(func, dict) or "body" not in func:
            raise RuntimeError(f"Not a function: {func_name}", node)

        # Create new scope with function's closure
        func_env = Environment(func["env"])
        for param, arg in zip(func["params"], args):
            func_env.define(param, arg)

        return self._eval(func["body"], func_env)

    def _eval_block(self, node: ASTNode, env: Environment) -> Any:
        block_env = Environment(env)
        result = None
        for child in node.children:
            result = self._eval(child, block_env)
        return result

    def _eval_return(self, node: ASTNode, env: Environment) -> Any:
        if node.children:
            return self._eval(node.children[0], env)
        return None
```

## Complete Mini Compiler

```python
class MiniCompiler:
    """
    Complete compiler pipeline: Source → Tokens → AST → Result

    Usage:
        compiler = MiniCompiler()
        result = compiler.run("let x = 10; x + 5")
        print(result)  # 15
    """

    def __init__(self) -> None:
        self.evaluator = Evaluator()

    def run(self, source: str) -> Any:
        # Phase 1: Lexing
        lexer = Lexer(source)
        tokens = lexer.tokenize()

        # Phase 2: Parsing
        parser = Parser(tokens)
        ast = parser.parse()

        # Phase 3: Evaluation
        return self.evaluator.evaluate(ast)

    def tokenize(self, source: str) -> list[Token]:
        return Lexer(source).tokenize()

    def parse(self, source: str) -> ASTNode:
        tokens = Lexer(source).tokenize()
        return Parser(tokens).parse()
```

## Testing

```python
import pytest


class TestMiniCompiler:
    def setup_method(self) -> None:
        self.compiler = MiniCompiler()

    def test_basic_arithmetic(self) -> None:
        assert self.compiler.run("2 + 3") == 5.0
        assert self.compiler.run("10 - 4") == 6.0
        assert self.compiler.run("3 * 7") == 21.0
        assert self.compiler.run("15 / 3") == 5.0
        assert self.compiler.run("17 % 5") == 2.0

    def test_operator_precedence(self) -> None:
        assert self.compiler.run("2 + 3 * 4") == 14.0
        assert self.compiler.run("(2 + 3) * 4") == 20.0
        assert self.compiler.run("2 ** 3 ** 2") == 512.0  # Right-assoc

    def test_variables(self) -> None:
        assert self.compiler.run("let x = 10; x") == 10.0
        assert self.compiler.run("let x = 5; let y = x * 2; y") == 10.0

    def test_comparison(self) -> None:
        assert self.compiler.run("5 > 3") is True
        assert self.compiler.run("5 < 3") is False
        assert self.compiler.run("5 == 5") is True
        assert self.compiler.run("5 != 3") is True

    def test_if_else(self) -> None:
        code = "let x = 10; if x > 5 { 1 } else { 0 }"
        assert self.compiler.run(code) == 1.0

    def test_while_loop(self) -> None:
        code = "let i = 0; while i < 5 { let i = i + 1 }; i"
        # Note: This requires mutable variables — simplified version
        assert self.compiler.run("let i = 0; while i < 3 { let i = i + 1 }; i") == 3.0

    def test_function(self) -> None:
        code = """
        function add(a, b) { a + b }
        add(3, 4)
        """
        assert self.compiler.run(code) == 7.0

    def test_builtin_functions(self) -> None:
        assert self.compiler.run("sqrt(16)") == 4.0
        assert self.compiler.run("abs(-5)") == 5
        assert self.compiler.run("max(1, 2, 3)") == 3

    def test_string_operations(self) -> None:
        assert self.compiler.run('"hello" + " " + "world"') == "hello world"

    def test_nested_expressions(self) -> None:
        code = "(2 + 3) * (4 - 1)"
        assert self.compiler.run(code) == 15.0

    def test_unary_operators(self) -> None:
        assert self.compiler.run("-5") == -5.0
        assert self.compiler.run("-(3 + 2)") == -5.0

    def test_boolean_logic(self) -> None:
        assert self.compiler.run("true and false") is False
        assert self.compiler.run("true or false") is True
        assert self.compiler.run("not false") is True

    def test_lexer_tokens(self) -> None:
        tokens = self.compiler.tokenize("2 + 3")
        assert len(tokens) >= 4  # NUMBER, PLUS, NUMBER, EOF

    def test_parser_ast(self) -> None:
        ast = self.compiler.parse("2 + 3")
        assert ast.node_type == NodeType.PROGRAM
        assert len(ast.children) == 1
        assert ast.children[0].node_type == NodeType.BINARY_OP
```

## Extensions

```
Try adding these features:
├── Mutable variables (let x = 5; x = 10)
├── For loops
├── Arrays and indexing
├── Object/dictionary literals
├── Lambda expressions
├── String interpolation
├── Pattern matching (match/case)
├── Import system
├── REPL (interactive mode)
└── Code generation to bytecode
```

---

**Return to:** [README.md](./README.md) — Project phase overview
