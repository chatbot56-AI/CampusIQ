export interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

// Format: [topicId]: Flashcard[]
// Every topicId from curriculum.ts MUST have a corresponding entry here.
export const UNIVERSAL_FLASHCARDS: Record<string, Flashcard[]> = {

  // ───────────────────────────────────────────────────────
  // SUBJECT: Automata Theory (automata-theory)
  // ───────────────────────────────────────────────────────

  "re-rl": [
    { id: "re-1", question: "What is a regular expression?", answer: "A sequence of characters that defines a search pattern for strings." },
    { id: "re-2", question: "What is a regular language?", answer: "A language that can be expressed by a regular expression or recognized by a finite automaton." },
    { id: "re-3", question: "What are the three basic operations in regular expressions?", answer: "Union (|), Concatenation (.), and Kleene Star (*)." },
    { id: "re-4", question: "What does the Kleene Star (*) operator do?", answer: "It matches zero or more repetitions of the preceding element." },
    { id: "re-5", question: "Can every regular language be represented by a DFA?", answer: "Yes, every regular language has an equivalent DFA." },
    { id: "re-6", question: "What is the empty string symbol in formal language theory?", answer: "Epsilon (ε)." },
    { id: "re-7", question: "Is the empty set a regular language?", answer: "Yes, the empty set (∅) is a regular language." },
    { id: "re-8", question: "What does the union operation (A ∪ B) produce?", answer: "A language containing all strings in A, in B, or in both." },
    { id: "re-9", question: "What is the Pumping Lemma used for?", answer: "To prove that a given language is NOT regular." },
    { id: "re-10", question: "Are all finite languages regular?", answer: "Yes, every finite language is regular." }
  ],

  "fa-intro": [
    { id: "fa-1", question: "What is a Finite Automaton?", answer: "A mathematical model of computation with a finite number of states, transitions, a start state, and accept states." },
    { id: "fa-2", question: "What is the key difference between DFA and NFA?", answer: "A DFA has exactly one transition per input symbol per state; an NFA can have zero, one, or multiple." },
    { id: "fa-3", question: "What are the 5 components of a DFA?", answer: "A finite set of states (Q), input alphabet (Σ), transition function (δ), start state (q₀), and accept states (F)." },
    { id: "fa-4", question: "Can every NFA be converted to an equivalent DFA?", answer: "Yes, using the subset construction (powerset construction) algorithm." },
    { id: "fa-5", question: "What does a 'dead state' mean in a DFA?", answer: "A non-accepting state from which no accepting state can be reached." },
    { id: "fa-6", question: "What is an epsilon (ε) transition in an NFA?", answer: "A transition that occurs without consuming any input symbol." },
    { id: "fa-7", question: "What does it mean for a DFA to 'accept' a string?", answer: "The DFA ends in an accept state after processing all characters of the string." },
    { id: "fa-8", question: "What is the worst-case state blowup when converting NFA to DFA?", answer: "An NFA with n states can produce a DFA with up to 2^n states." },
    { id: "fa-9", question: "Are DFA and NFA equivalent in computational power?", answer: "Yes, they recognize exactly the same class of languages (regular languages)." },
    { id: "fa-10", question: "What is the transition function δ?", answer: "A function that maps a (state, input symbol) pair to the next state (DFA) or set of states (NFA)." }
  ],

  // ───────────────────────────────────────────────────────
  // SUBJECT: Advanced Object-Oriented Concepts (advanced-ooc)
  // UNIT 1: Foundations of Java
  // ───────────────────────────────────────────────────────

  "java-buzzwords": [
    { id: "jb-1", question: "What does WORA stand for?", answer: "Write Once, Run Anywhere." },
    { id: "jb-2", question: "Which buzzword refers to Java's platform independence?", answer: "Architecture-Neutral." },
    { id: "jb-3", question: "What does the 'Robust' buzzword imply in Java?", answer: "Strong memory management and exception handling." },
    { id: "jb-4", question: "Is Java a purely object-oriented language?", answer: "No, because it supports primitive data types like int and char." },
    { id: "jb-5", question: "What buzzword describes Java's automatic memory management?", answer: "Garbage Collection." },
    { id: "jb-6", question: "What does 'Dynamic' mean in the context of Java buzzwords?", answer: "Java can adapt to an evolving environment by loading classes on demand." },
    { id: "jb-7", question: "What is the 'Multithreaded' capability in Java?", answer: "The ability to execute multiple parts of a program concurrently." },
    { id: "jb-8", question: "Which buzzword relates to Java's byte-code being verified before execution?", answer: "Secure." },
    { id: "jb-9", question: "What makes Java 'Portable'?", answer: "The combination of architecture-neutrality and no implementation-dependent aspects." },
    { id: "jb-10", question: "What is the role of the JIT compiler regarding performance?", answer: "It compiles byte-code into native machine code at runtime for high performance." }
  ],

  "jvm-jit-bytecode": [
    { id: "jvm-1", question: "What are the three main components of JVM?", answer: "Class Loader, Runtime Data Areas, and Execution Engine." },
    { id: "jvm-2", question: "What is the role of the Class Loader in JVM?", answer: "It loads, links, and initializes class files into memory." },
    { id: "jvm-3", question: "Which memory area in JVM stores class-level data like static variables and method code?", answer: "The Method Area." },
    { id: "jvm-4", question: "Where are objects and their instance variables allocated in the JVM?", answer: "The Heap." },
    { id: "jvm-5", question: "Is the JVM Heap shared among all threads?", answer: "Yes, the Heap is shared across all threads in the JVM." },
    { id: "jvm-6", question: "What does the JVM Stack store?", answer: "Local variables, method calls, and partial results for each individual thread." },
    { id: "jvm-7", question: "What is the purpose of the PC Register?", answer: "It holds the address of the currently executing JVM instruction for a thread." },
    { id: "jvm-8", question: "What part of the Execution Engine translates bytecode to native machine code?", answer: "The Just-In-Time (JIT) compiler." },
    { id: "jvm-9", question: "What is the role of the Garbage Collector in the JVM?", answer: "It automatically identifies and deletes unreachable objects from the Heap to free memory." },
    { id: "jvm-10", question: "What is the Native Method Stack?", answer: "A memory area used for executing methods written in languages other than Java (like C/C++)." }
  ],

  "java-program-structure": [
    { id: "jps-1", question: "What is the entry point of every Java application?", answer: "The public static void main(String[] args) method." },
    { id: "jps-2", question: "What is a Java package?", answer: "A namespace that organizes related classes and interfaces." },
    { id: "jps-3", question: "What keyword is used to include external classes?", answer: "import." },
    { id: "jps-4", question: "Must a Java file name match the public class name?", answer: "Yes, the file name must exactly match the public class name with a .java extension." },
    { id: "jps-5", question: "What is a Java source file compiled into?", answer: "Bytecode stored in a .class file." },
    { id: "jps-6", question: "What are the two types of comments in Java?", answer: "Single-line (//) and multi-line (/* */) comments. Javadoc (/** */) is also used." },
    { id: "jps-7", question: "What does 'public static void main' mean?", answer: "public = accessible everywhere, static = no object needed, void = returns nothing." },
    { id: "jps-8", question: "What is the default package in Java?", answer: "The unnamed package — classes without a package statement belong to it." },
    { id: "jps-9", question: "What tool compiles Java source code?", answer: "javac (the Java Compiler)." },
    { id: "jps-10", question: "What tool runs compiled Java bytecode?", answer: "java (the Java Runtime launcher / JVM)." }
  ],

  "java-basic-syntax": [
    { id: "jbs-1", question: "What are the 8 primitive data types in Java?", answer: "byte, short, int, long, float, double, boolean, char." },
    { id: "jbs-2", question: "What is the default value of an int variable in Java?", answer: "0." },
    { id: "jbs-3", question: "What is the difference between '==' and '.equals()' in Java?", answer: "'==' compares references; '.equals()' compares the actual content/values of objects." },
    { id: "jbs-4", question: "What is type casting in Java?", answer: "Converting a value from one data type to another (e.g., int to double)." },
    { id: "jbs-5", question: "What is the difference between implicit and explicit casting?", answer: "Implicit (widening) is automatic; explicit (narrowing) requires a cast operator." },
    { id: "jbs-6", question: "What does the 'final' keyword do for a variable?", answer: "It makes the variable a constant — its value cannot be changed after initialization." },
    { id: "jbs-7", question: "What is the scope of a local variable?", answer: "It is accessible only within the block or method where it is declared." },
    { id: "jbs-8", question: "What are Java operators?", answer: "Symbols that perform operations on operands: arithmetic (+,-), relational (>,<), logical (&&,||), etc." },
    { id: "jbs-9", question: "What is the ternary operator in Java?", answer: "condition ? valueIfTrue : valueIfFalse — a shorthand for if-else." },
    { id: "jbs-10", question: "Is Java case-sensitive?", answer: "Yes, 'myVar' and 'MyVar' are treated as different identifiers." }
  ],

  "strings-control-flow": [
    { id: "scf-1", question: "Are Java Strings mutable or immutable?", answer: "Immutable — once created, a String's value cannot be changed." },
    { id: "scf-2", question: "What is the String Pool in Java?", answer: "A special memory area in the Heap that stores unique string literals for reuse." },
    { id: "scf-3", question: "What is the difference between String and StringBuilder?", answer: "String is immutable; StringBuilder is mutable and more efficient for frequent modifications." },
    { id: "scf-4", question: "What are the three types of loops in Java?", answer: "for, while, and do-while loops." },
    { id: "scf-5", question: "What does the 'break' statement do?", answer: "It immediately exits the current loop or switch statement." },
    { id: "scf-6", question: "What does the 'continue' statement do?", answer: "It skips the current iteration and jumps to the next iteration of the loop." },
    { id: "scf-7", question: "What is a switch-case statement?", answer: "A multi-way branch statement that selects one of many code blocks to execute based on a value." },
    { id: "scf-8", question: "How do you find the length of a String in Java?", answer: "Using the .length() method." },
    { id: "scf-9", question: "What does .charAt(int index) return?", answer: "The character at the specified index position in the String." },
    { id: "scf-10", question: "What is an enhanced for loop (for-each)?", answer: "A simplified loop syntax for iterating over arrays or collections: for(type item : collection)." }
  ],

  "arrays-scanner": [
    { id: "as-1", question: "What is an array in Java?", answer: "A fixed-size, ordered collection of elements of the same data type." },
    { id: "as-2", question: "How do you declare an integer array in Java?", answer: "int[] arr = new int[size]; or int[] arr = {1, 2, 3};" },
    { id: "as-3", question: "What is the index of the first element in a Java array?", answer: "0 (zero-indexed)." },
    { id: "as-4", question: "What exception is thrown for an invalid array index?", answer: "ArrayIndexOutOfBoundsException." },
    { id: "as-5", question: "What is a 2D array?", answer: "An array of arrays, used to represent matrices or grids: int[][] matrix = new int[rows][cols];" },
    { id: "as-6", question: "What class is used for user input in Java?", answer: "java.util.Scanner." },
    { id: "as-7", question: "How do you read an integer from the console using Scanner?", answer: "scanner.nextInt()." },
    { id: "as-8", question: "What is the difference between next() and nextLine() in Scanner?", answer: "next() reads a single token (word); nextLine() reads the entire line including spaces." },
    { id: "as-9", question: "How do you find the length of an array?", answer: "Using the .length property (not a method — no parentheses)." },
    { id: "as-10", question: "What is a jagged array?", answer: "A 2D array where each row can have a different number of columns." }
  ],

  "oop-concepts-intro": [
    { id: "oop-1", question: "What are the four pillars of OOP?", answer: "Encapsulation, Abstraction, Inheritance, and Polymorphism." },
    { id: "oop-2", question: "What is Encapsulation?", answer: "Wrapping data (variables) and code (methods) together into a single unit (class), restricting direct access." },
    { id: "oop-3", question: "What is Abstraction?", answer: "Hiding complex implementation details and showing only the essential features." },
    { id: "oop-4", question: "What is a class in Java?", answer: "A blueprint or template for creating objects that defines properties and behaviors." },
    { id: "oop-5", question: "What is an object in Java?", answer: "An instance of a class that has its own state (fields) and behavior (methods)." },
    { id: "oop-6", question: "What keyword is used to create an object?", answer: "The 'new' keyword." },
    { id: "oop-7", question: "What is the difference between a class and an object?", answer: "A class is a template/blueprint; an object is a concrete instance created from that class." },
    { id: "oop-8", question: "What is a method in OOP?", answer: "A function defined inside a class that describes the behavior of objects." },
    { id: "oop-9", question: "What does 'state' refer to in OOP?", answer: "The data/values stored in an object's instance variables (fields) at a given time." },
    { id: "oop-10", question: "What is message passing in OOP?", answer: "Objects communicating by calling each other's methods." }
  ],

  "defining-members": [
    { id: "dm-1", question: "What are instance variables?", answer: "Variables declared inside a class but outside any method — each object gets its own copy." },
    { id: "dm-2", question: "What are class (static) variables?", answer: "Variables declared with the 'static' keyword — shared among all instances of the class." },
    { id: "dm-3", question: "What is a method signature?", answer: "The combination of the method name and its parameter list." },
    { id: "dm-4", question: "What does 'void' mean as a return type?", answer: "The method does not return any value." },
    { id: "dm-5", question: "What is method overloading?", answer: "Defining multiple methods with the same name but different parameter lists in the same class." },
    { id: "dm-6", question: "What is the 'static' keyword used for?", answer: "To create members that belong to the class itself rather than to any specific instance." },
    { id: "dm-7", question: "Can a static method access instance variables directly?", answer: "No, static methods can only directly access other static members." },
    { id: "dm-8", question: "What is a local variable?", answer: "A variable declared inside a method — it exists only during the method's execution." },
    { id: "dm-9", question: "What is the difference between pass-by-value and pass-by-reference?", answer: "Java is always pass-by-value. For objects, the reference value (address) is passed, not the object itself." },
    { id: "dm-10", question: "What is variable shadowing?", answer: "When a local variable has the same name as an instance variable, hiding the instance variable within that scope." }
  ],

  "constructor-info-passing": [
    { id: "ci-1", question: "What is a constructor in Java?", answer: "A special method that initializes an object when it is created, having the same name as the class." },
    { id: "ci-2", question: "Does a constructor have a return type?", answer: "No, constructors do not have any return type, not even void." },
    { id: "ci-3", question: "What is a default constructor?", answer: "A no-argument constructor automatically provided by Java if no constructor is explicitly defined." },
    { id: "ci-4", question: "What is constructor overloading?", answer: "Defining multiple constructors with different parameter lists in the same class." },
    { id: "ci-5", question: "What does 'this()' do in a constructor?", answer: "It calls another constructor of the same class (constructor chaining)." },
    { id: "ci-6", question: "What is the purpose of parameterized constructors?", answer: "To initialize an object with specific values at the time of creation." },
    { id: "ci-7", question: "Can a constructor be private?", answer: "Yes, it prevents instantiation from outside the class (used in Singleton pattern)." },
    { id: "ci-8", question: "What is a copy constructor?", answer: "A constructor that creates a new object as a copy of an existing object." },
    { id: "ci-9", question: "When is a constructor called?", answer: "Automatically when a new object is created using the 'new' keyword." },
    { id: "ci-10", question: "What happens if you define a constructor but no default constructor?", answer: "Java will NOT provide a default constructor — you must call the defined one." }
  ],

  "access-control-this": [
    { id: "act-1", question: "What are the four access modifiers in Java?", answer: "public, protected, default (package-private), and private." },
    { id: "act-2", question: "What is the scope of the 'private' modifier?", answer: "Accessible only within the same class." },
    { id: "act-3", question: "What is the scope of the 'public' modifier?", answer: "Accessible from any class in any package." },
    { id: "act-4", question: "What is the scope of 'protected'?", answer: "Accessible within the same package and by subclasses in other packages." },
    { id: "act-5", question: "What is the default (package-private) access level?", answer: "Accessible only within the same package — no modifier keyword is used." },
    { id: "act-6", question: "What does the 'this' keyword refer to?", answer: "The current instance of the class." },
    { id: "act-7", question: "When is 'this' commonly used?", answer: "To distinguish instance variables from parameters with the same name." },
    { id: "act-8", question: "Can 'this' be used in a static context?", answer: "No, 'this' cannot be used inside static methods." },
    { id: "act-9", question: "What is a getter method?", answer: "A public method that returns the value of a private instance variable." },
    { id: "act-10", question: "What is a setter method?", answer: "A public method that sets/updates the value of a private instance variable." }
  ],

  // ───────────────────────────────────────────────────────
  // UNIT 2: Inheritance, Packages and Exceptions
  // ───────────────────────────────────────────────────────

  "inheritance-basics": [
    { id: "ib-1", question: "What keyword is used for inheritance in Java?", answer: "extends." },
    { id: "ib-2", question: "What relationship does inheritance represent?", answer: "An IS-A relationship (e.g., Dog IS-A Animal)." },
    { id: "ib-3", question: "What is a superclass (parent class)?", answer: "The class whose properties and methods are inherited by another class." },
    { id: "ib-4", question: "What is a subclass (child class)?", answer: "The class that inherits properties and methods from a parent class." },
    { id: "ib-5", question: "Can a subclass access private members of a superclass?", answer: "No, private members are not directly accessible — use getters/setters." },
    { id: "ib-6", question: "What is method overriding?", answer: "A subclass providing a specific implementation for a method already defined in its superclass." },
    { id: "ib-7", question: "Does Java support multiple inheritance with classes?", answer: "No, Java does not support multiple class inheritance — but it can be achieved with interfaces." },
    { id: "ib-8", question: "What is the 'super' keyword used for?", answer: "To call the superclass constructor or access superclass methods/fields from the subclass." },
    { id: "ib-9", question: "What are the types of inheritance in Java?", answer: "Single, Multilevel, and Hierarchical (Multiple inheritance is supported only via interfaces)." },
    { id: "ib-10", question: "What is the main advantage of inheritance?", answer: "Code reusability — common code is written once in the parent and shared by all children." }
  ],
};
