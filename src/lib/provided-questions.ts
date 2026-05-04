export interface ContextFillerQuestion {
  id: string;
  sentence: string; // Use "________" for the blank (8 underscores)
  answer: string;
  hint: string;
}

export const MANUAL_TOPIC_DATA: Record<string, ContextFillerQuestion[]> = {
  "access-control-this": [
    {
      id: "act-1",
      sentence: "In Java, the ________ access modifier makes a member visible only within its own class.",
      answer: "private",
      hint: "The most restrictive access level."
    },
    {
      id: "act-2",
      sentence: "The ________ keyword refers to the current instance of the class.",
      answer: "this",
      hint: "Used to avoid naming conflicts between fields and parameters."
    },
    {
      id: "act-3",
      sentence: "Members with ________ access are accessible to classes in the same package and to subclasses in any package.",
      answer: "protected",
      hint: "Between default and public."
    }
  ],
  "advanced-ooc": [
    {
      id: "ooc-1",
      sentence: "In Java, the ________ keyword is used to create a subclass from a parent class.",
      answer: "extends",
      hint: "Related to inheritance."
    },
    {
      id: "ooc-2",
      sentence: "A ________ method has no body and must be implemented by a non-abstract subclass.",
      answer: "abstract",
      hint: "It acts as a template."
    }
  ],
};

export interface MatchingPair {
  id: string;
  concept: string;
  definition: string;
}

export const CONCEPT_MATCHER_DB: Record<string, MatchingPair[]> = {
  "automata-theory": [
    { id: "m1", concept: "DFA", definition: "Deterministic Finite Automata - has exactly one transition for every state and input." },
    { id: "m2", concept: "NFA", definition: "Non-deterministic Finite Automata - can have zero, one, or multiple transitions for an input." },
    { id: "m3", concept: "Regex", definition: "A sequence of characters that specifies a search pattern in text." },
    { id: "m4", concept: "Pumping Lemma", definition: "Used to prove that a language is not regular." },
  ],
  "access-control-this": [
    { id: "m1", concept: "private", definition: "Access modifier that restricts visibility to within the same class." },
    { id: "m2", concept: "protected", definition: "Access modifier that allows visibility to subclasses and classes in the same package." },
    { id: "m3", concept: "this", definition: "Keyword used to refer to the current object instance." },
    { id: "m4", concept: "package-private", definition: "Default access level when no modifier is specified." },
  ]
};

// ─────────────────────────────────────────────────────────
// RAPID FIRE — True/False Statement Bank
// ─────────────────────────────────────────────────────────

export interface RapidFireStatement {
  id: string;
  statement: string;
  isTrue: boolean;
  explanation: string;
}

export const RAPID_FIRE_DB: Record<string, RapidFireStatement[]> = {

  // ── Automata Theory ──

  "re-rl": [
    { id: "rf-1", statement: "A regular expression can describe any language.", isTrue: false, explanation: "Regular expressions can only describe regular languages, not context-free or context-sensitive ones." },
    { id: "rf-2", statement: "The Kleene Star (*) matches one or more repetitions.", isTrue: false, explanation: "Kleene Star matches zero or more repetitions. Kleene Plus (+) matches one or more." },
    { id: "rf-3", statement: "Every finite language is a regular language.", isTrue: true, explanation: "All finite languages can be expressed as a union of finite strings, making them regular." },
    { id: "rf-4", statement: "The empty string ε is a valid regular expression.", isTrue: true, explanation: "ε represents the language containing only the empty string." },
    { id: "rf-5", statement: "The Pumping Lemma can be used to prove a language IS regular.", isTrue: false, explanation: "The Pumping Lemma can only prove a language is NOT regular (proof by contradiction)." },
    { id: "rf-6", statement: "Union of two regular languages is always regular.", isTrue: true, explanation: "Regular languages are closed under union, intersection, and complementation." },
    { id: "rf-7", statement: "The empty set ∅ is not a regular language.", isTrue: false, explanation: "The empty set is a regular language — it can be accepted by a DFA with no accept states." },
    { id: "rf-8", statement: "Concatenation of two regular languages produces a regular language.", isTrue: true, explanation: "Regular languages are closed under concatenation." },
    { id: "rf-9", statement: "A regular expression a|b matches the string 'ab'.", isTrue: false, explanation: "a|b matches 'a' or 'b', not the concatenation 'ab'. For 'ab', you need the expression ab." },
    { id: "rf-10", statement: "Every regular language has a unique minimal DFA.", isTrue: true, explanation: "The Myhill-Nerode theorem guarantees a unique (up to isomorphism) minimal DFA for every regular language." },
  ],

  "fa-intro": [
    { id: "rf-1", statement: "A DFA can have multiple start states.", isTrue: false, explanation: "A DFA has exactly one start state." },
    { id: "rf-2", statement: "An NFA can have ε-transitions (transitions without consuming input).", isTrue: true, explanation: "ε-transitions allow an NFA to change state without reading any input symbol." },
    { id: "rf-3", statement: "Every NFA can be converted to an equivalent DFA.", isTrue: true, explanation: "The subset construction algorithm converts any NFA to a DFA recognizing the same language." },
    { id: "rf-4", statement: "A DFA with n states always produces an NFA with n states.", isTrue: true, explanation: "Every DFA is already a valid NFA (DFA is a special case of NFA)." },
    { id: "rf-5", statement: "An NFA with 5 states may require a DFA with up to 32 states.", isTrue: true, explanation: "The worst case is 2^n states, so 2^5 = 32." },
    { id: "rf-6", statement: "DFA and NFA recognize different classes of languages.", isTrue: false, explanation: "Both DFA and NFA recognize exactly the same class: regular languages." },
    { id: "rf-7", statement: "A dead state in a DFA is also called a trap state.", isTrue: true, explanation: "A dead/trap state is a non-accepting state that loops on all inputs." },
    { id: "rf-8", statement: "The transition function of a DFA maps to a SET of states.", isTrue: false, explanation: "A DFA's transition function maps to exactly one state. An NFA's maps to a set of states." },
    { id: "rf-9", statement: "A finite automaton can have zero accept states.", isTrue: true, explanation: "A FA with no accept states simply rejects all inputs — it recognizes the empty language." },
    { id: "rf-10", statement: "The start state of a DFA cannot also be an accept state.", isTrue: false, explanation: "The start state can be an accept state — this means the empty string ε is accepted." },
  ],

  // ── Advanced OOC — Unit 1 ──

  "java-buzzwords": [
    { id: "rf-1", statement: "Java is a purely object-oriented programming language.", isTrue: false, explanation: "Java supports primitive types (int, char, boolean, etc.), making it not purely object-oriented." },
    { id: "rf-2", statement: "WORA stands for 'Write Once, Run Anywhere'.", isTrue: true, explanation: "WORA describes Java's platform independence through bytecode and the JVM." },
    { id: "rf-3", statement: "Java is an interpreted language only.", isTrue: false, explanation: "Java uses both compilation (javac → bytecode) and interpretation/JIT (JVM executes bytecode)." },
    { id: "rf-4", statement: "The 'Robust' buzzword implies Java has strong type checking and exception handling.", isTrue: true, explanation: "Robust refers to Java's strong memory management, type checking, and exception handling." },
    { id: "rf-5", statement: "Java programs are compiled directly to native machine code.", isTrue: false, explanation: "Java programs are compiled to platform-independent bytecode, not native machine code." },
    { id: "rf-6", statement: "Garbage Collection in Java must be triggered manually by the programmer.", isTrue: false, explanation: "Garbage Collection runs automatically — the programmer can suggest it with System.gc() but cannot force it." },
    { id: "rf-7", statement: "Java supports multithreading natively.", isTrue: true, explanation: "Java has built-in support for multithreading via the Thread class and Runnable interface." },
    { id: "rf-8", statement: "'Architecture-Neutral' means Java bytecode can run on any platform with a JVM.", isTrue: true, explanation: "Bytecode is architecture-neutral; the JVM handles platform-specific translation." },
    { id: "rf-9", statement: "Java's security model includes bytecode verification.", isTrue: true, explanation: "The JVM verifier checks bytecode before execution to prevent malicious code." },
    { id: "rf-10", statement: "The 'Dynamic' buzzword means Java cannot load classes at runtime.", isTrue: false, explanation: "Dynamic means Java CAN load classes on demand at runtime using reflection and class loaders." },
  ],

  "jvm-jit-bytecode": [
    { id: "rf-1", statement: "The JVM is platform-independent.", isTrue: false, explanation: "The JVM itself is platform-dependent (different JVM for each OS). The bytecode is platform-independent." },
    { id: "rf-2", statement: "The Class Loader loads .class files into the JVM memory.", isTrue: true, explanation: "The Class Loader subsystem loads, links, and initializes class files." },
    { id: "rf-3", statement: "The Heap area is private to each thread.", isTrue: false, explanation: "The Heap is shared among ALL threads. The Stack is private to each thread." },
    { id: "rf-4", statement: "The JIT compiler converts bytecode to native machine code at runtime.", isTrue: true, explanation: "JIT (Just-In-Time) compiles frequently used bytecode into optimized native code." },
    { id: "rf-5", statement: "The Method Area stores local variables and method calls.", isTrue: false, explanation: "The Method Area stores class-level data (metadata, static variables). The Stack stores local variables." },
    { id: "rf-6", statement: "Each thread has its own PC (Program Counter) Register.", isTrue: true, explanation: "The PC Register holds the address of the current instruction for each individual thread." },
    { id: "rf-7", statement: "The Garbage Collector runs in the Stack memory area.", isTrue: false, explanation: "The Garbage Collector operates on the Heap, removing unreachable objects." },
    { id: "rf-8", statement: "The Native Method Stack is used for methods written in C/C++.", isTrue: true, explanation: "It supports the execution of native methods (non-Java code) called via JNI." },
    { id: "rf-9", statement: "Bytecode files have the .java extension.", isTrue: false, explanation: "Bytecode files have the .class extension. Source code files have the .java extension." },
    { id: "rf-10", statement: "The Execution Engine contains both an Interpreter and a JIT Compiler.", isTrue: true, explanation: "The Execution Engine uses an interpreter for initial execution and JIT for optimization." },
  ],

  "java-program-structure": [
    { id: "rf-1", statement: "A Java file can contain multiple public classes.", isTrue: false, explanation: "A Java file can have at most one public class, and its name must match the file name." },
    { id: "rf-2", statement: "The main method must be declared as 'public static void main(String[] args)'.", isTrue: true, explanation: "This exact signature is required for the JVM to find and execute the program entry point." },
    { id: "rf-3", statement: "Java programs can run without a main method.", isTrue: false, explanation: "A standard Java application requires a main method as its entry point." },
    { id: "rf-4", statement: "The javac command is used to run a compiled Java program.", isTrue: false, explanation: "javac compiles source code. The java command runs the compiled bytecode." },
    { id: "rf-5", statement: "Comments in Java are executed by the compiler.", isTrue: false, explanation: "Comments are ignored by the compiler — they exist for developer documentation only." },
    { id: "rf-6", statement: "The import statement makes classes from other packages available.", isTrue: true, explanation: "import allows you to use classes from other packages without fully qualifying their names." },
    { id: "rf-7", statement: "Package declaration must be the first statement in a Java source file.", isTrue: true, explanation: "If present, the package statement must come before all imports and class declarations." },
    { id: "rf-8", statement: "Java source files are compiled into .exe files.", isTrue: false, explanation: "Java source files (.java) are compiled into bytecode (.class) files, not native executables." },
    { id: "rf-9", statement: "Javadoc comments start with /** and end with */.", isTrue: true, explanation: "Javadoc comments use /** ... */ syntax and can be processed by the javadoc tool." },
    { id: "rf-10", statement: "'static' means the method belongs to the class, not any specific object.", isTrue: true, explanation: "Static methods can be called without creating an instance of the class." },
  ],

  "java-basic-syntax": [
    { id: "rf-1", statement: "Java has 8 primitive data types.", isTrue: true, explanation: "byte, short, int, long, float, double, boolean, char." },
    { id: "rf-2", statement: "The default value of a boolean variable is true.", isTrue: false, explanation: "The default value of a boolean is false." },
    { id: "rf-3", statement: "'==' always compares the content of objects.", isTrue: false, explanation: "'==' compares references (memory addresses) for objects. Use .equals() for content comparison." },
    { id: "rf-4", statement: "A 'final' variable can be reassigned after initialization.", isTrue: false, explanation: "final makes a variable constant — its value cannot be changed once assigned." },
    { id: "rf-5", statement: "Widening type conversion is done automatically by Java.", isTrue: true, explanation: "Implicit casting (e.g., int to double) happens automatically because no data is lost." },
    { id: "rf-6", statement: "char in Java stores 16-bit Unicode characters.", isTrue: true, explanation: "Java uses 16-bit Unicode (UTF-16), allowing it to represent a wide range of characters." },
    { id: "rf-7", statement: "Local variables are automatically initialized to default values.", isTrue: false, explanation: "Local variables must be explicitly initialized before use. Only instance/class variables get defaults." },
    { id: "rf-8", statement: "The ternary operator can replace simple if-else statements.", isTrue: true, explanation: "condition ? valueIfTrue : valueIfFalse is a compact alternative to if-else." },
    { id: "rf-9", statement: "Java identifiers can start with a number.", isTrue: false, explanation: "Identifiers must start with a letter, underscore (_), or dollar sign ($), not a digit." },
    { id: "rf-10", statement: "double is the default data type for decimal numbers in Java.", isTrue: true, explanation: "Decimal literals like 3.14 default to double. Use 3.14f to make it a float." },
  ],

  "strings-control-flow": [
    { id: "rf-1", statement: "Strings in Java are mutable.", isTrue: false, explanation: "Strings are immutable. Once created, their content cannot be changed." },
    { id: "rf-2", statement: "StringBuilder is thread-safe.", isTrue: false, explanation: "StringBuilder is NOT thread-safe. StringBuffer is the thread-safe alternative." },
    { id: "rf-3", statement: "The String Pool helps optimize memory by reusing string literals.", isTrue: true, explanation: "Identical string literals share the same reference in the String Pool." },
    { id: "rf-4", statement: "A do-while loop executes its body at least once.", isTrue: true, explanation: "The condition is checked after the first execution, guaranteeing at least one iteration." },
    { id: "rf-5", statement: "The 'break' statement skips to the next loop iteration.", isTrue: false, explanation: "'break' exits the loop entirely. 'continue' skips to the next iteration." },
    { id: "rf-6", statement: "A switch statement in Java can use String values.", isTrue: true, explanation: "Since Java 7, switch supports String, int, char, byte, short, and enum types." },
    { id: "rf-7", statement: ".length() is a property of String, not a method.", isTrue: false, explanation: ".length() is a method for Strings (with parentheses). For arrays, .length is a property (no parentheses)." },
    { id: "rf-8", statement: "The for-each loop can be used to modify array elements directly.", isTrue: false, explanation: "For-each provides a read-only copy of each element. To modify, use a traditional for loop with index." },
    { id: "rf-9", statement: "String concatenation using '+' creates a new String object each time.", isTrue: true, explanation: "Because Strings are immutable, each '+' operation creates a new String in memory." },
    { id: "rf-10", statement: ".equals() checks reference equality for Strings.", isTrue: false, explanation: ".equals() checks content equality. '==' checks reference equality." },
  ],

  "arrays-scanner": [
    { id: "rf-1", statement: "Arrays in Java are fixed-size once created.", isTrue: true, explanation: "Array size is set at creation and cannot be changed. Use ArrayList for dynamic sizing." },
    { id: "rf-2", statement: "Array indices in Java start from 1.", isTrue: false, explanation: "Java arrays are zero-indexed — the first element is at index 0." },
    { id: "rf-3", statement: "ArrayIndexOutOfBoundsException is a checked exception.", isTrue: false, explanation: "It's an unchecked (runtime) exception, a subclass of RuntimeException." },
    { id: "rf-4", statement: "A 2D array in Java is an array of arrays.", isTrue: true, explanation: "Java implements multidimensional arrays as arrays of arrays, allowing jagged arrays." },
    { id: "rf-5", statement: "Scanner.nextInt() reads the entire line of input.", isTrue: false, explanation: "nextInt() reads only the next integer token. nextLine() reads the entire line." },
    { id: "rf-6", statement: "The .length property of an array requires parentheses.", isTrue: false, explanation: "For arrays, .length is a field (no parentheses). For Strings, .length() is a method." },
    { id: "rf-7", statement: "Scanner can read input from files as well as the keyboard.", isTrue: true, explanation: "Scanner can accept System.in, File objects, or String sources as input." },
    { id: "rf-8", statement: "A jagged array has rows with different numbers of columns.", isTrue: true, explanation: "In a jagged array, each row can be independently sized." },
    { id: "rf-9", statement: "Arrays can store elements of different data types.", isTrue: false, explanation: "Java arrays are homogeneous — all elements must be the same type." },
    { id: "rf-10", statement: "The Arrays.sort() method can sort an array in ascending order.", isTrue: true, explanation: "java.util.Arrays.sort() sorts primitive and object arrays in ascending order." },
  ],

  "oop-concepts-intro": [
    { id: "rf-1", statement: "Encapsulation and Abstraction mean the same thing.", isTrue: false, explanation: "Encapsulation bundles data + methods together. Abstraction hides complexity and shows only essentials." },
    { id: "rf-2", statement: "An object is an instance of a class.", isTrue: true, explanation: "A class is a blueprint; an object is a concrete instance created from that blueprint." },
    { id: "rf-3", statement: "You need the 'new' keyword to create objects in Java.", isTrue: true, explanation: "The 'new' keyword allocates memory on the heap and invokes the constructor." },
    { id: "rf-4", statement: "A class can contain both data (fields) and behavior (methods).", isTrue: true, explanation: "This is fundamental to OOP — classes encapsulate state and behavior together." },
    { id: "rf-5", statement: "Polymorphism means an object can take only one form.", isTrue: false, explanation: "Polymorphism ('many forms') allows objects to take multiple forms through overriding/overloading." },
    { id: "rf-6", statement: "Java supports all four pillars of OOP.", isTrue: true, explanation: "Java supports Encapsulation, Abstraction, Inheritance, and Polymorphism." },
    { id: "rf-7", statement: "Two objects of the same class share instance variable values.", isTrue: false, explanation: "Each object has its own copy of instance variables. Only static variables are shared." },
    { id: "rf-8", statement: "Message passing in OOP refers to objects calling each other's methods.", isTrue: true, explanation: "Objects communicate by invoking methods on each other, known as message passing." },
    { id: "rf-9", statement: "A class must have at least one object to be useful.", isTrue: false, explanation: "A class with only static members (like Math) is useful without any objects." },
    { id: "rf-10", statement: "Inheritance is an example of an IS-A relationship.", isTrue: true, explanation: "A Dog IS-A Animal, so Dog inherits from Animal." },
  ],

  "defining-members": [
    { id: "rf-1", statement: "Instance variables are shared among all objects of a class.", isTrue: false, explanation: "Each object has its own copy of instance variables. Static variables are shared." },
    { id: "rf-2", statement: "A static method can directly access instance variables.", isTrue: false, explanation: "Static methods can only access static members directly. They need an object reference for instance members." },
    { id: "rf-3", statement: "Method overloading means multiple methods with the same name but different parameters.", isTrue: true, explanation: "Overloaded methods share a name but differ in the number, type, or order of parameters." },
    { id: "rf-4", statement: "The return type alone can differentiate overloaded methods.", isTrue: false, explanation: "Method overloading is determined by parameter lists, not return types." },
    { id: "rf-5", statement: "Local variables exist only within the block where they are declared.", isTrue: true, explanation: "Local variables have block scope and are destroyed when the block exits." },
    { id: "rf-6", statement: "Java uses pass-by-reference for objects.", isTrue: false, explanation: "Java is always pass-by-value. For objects, the value of the reference is passed, not the object itself." },
    { id: "rf-7", statement: "A void method can contain a return statement.", isTrue: true, explanation: "A void method can use 'return;' (without a value) to exit early." },
    { id: "rf-8", statement: "Static variables are initialized when the class is first loaded.", isTrue: true, explanation: "Static members are loaded into memory during class loading, before any objects are created." },
    { id: "rf-9", statement: "Variable shadowing occurs when a local variable has the same name as an instance variable.", isTrue: true, explanation: "The local variable 'shadows' the instance variable within its scope." },
    { id: "rf-10", statement: "An instance method can access static variables.", isTrue: true, explanation: "Instance methods can access both static and instance members of the class." },
  ],

  "constructor-info-passing": [
    { id: "rf-1", statement: "A constructor can have a return type of void.", isTrue: false, explanation: "Constructors have NO return type — not even void." },
    { id: "rf-2", statement: "Java provides a default constructor if no constructor is defined.", isTrue: true, explanation: "The compiler auto-generates a no-arg default constructor if none is explicitly defined." },
    { id: "rf-3", statement: "Constructor overloading is not possible in Java.", isTrue: false, explanation: "You can define multiple constructors with different parameter lists (constructor overloading)." },
    { id: "rf-4", statement: "this() is used to call another constructor of the same class.", isTrue: true, explanation: "this() enables constructor chaining within the same class." },
    { id: "rf-5", statement: "A constructor is called explicitly by the programmer.", isTrue: false, explanation: "Constructors are called automatically when 'new' is used. You don't call them directly." },
    { id: "rf-6", statement: "A private constructor prevents external instantiation.", isTrue: true, explanation: "Private constructors restrict object creation from outside the class (used in Singleton pattern)." },
    { id: "rf-7", statement: "Constructors can be inherited by subclasses.", isTrue: false, explanation: "Constructors are NOT inherited. Subclasses must define their own or use super()." },
    { id: "rf-8", statement: "this() must be the first statement in a constructor.", isTrue: true, explanation: "If used, this() or super() must be the very first statement in a constructor body." },
    { id: "rf-9", statement: "If you define a parameterized constructor, the default constructor still exists.", isTrue: false, explanation: "Once you define any constructor, Java no longer provides the default one automatically." },
    { id: "rf-10", statement: "A constructor can throw exceptions.", isTrue: true, explanation: "Constructors can throw both checked and unchecked exceptions." },
  ],

  "access-control-this": [
    { id: "rf-1", statement: "The 'private' modifier allows access from any subclass.", isTrue: false, explanation: "private members are accessible ONLY within the same class — not even subclasses." },
    { id: "rf-2", statement: "'protected' members are accessible in the same package.", isTrue: true, explanation: "protected allows same-package access AND subclass access from any package." },
    { id: "rf-3", statement: "The default (package-private) access uses the keyword 'default'.", isTrue: false, explanation: "There is no keyword — default access is applied when NO modifier is specified." },
    { id: "rf-4", statement: "The 'this' keyword can be used inside static methods.", isTrue: false, explanation: "'this' refers to the current object instance, which doesn't exist in a static context." },
    { id: "rf-5", statement: "A getter method provides read access to private variables.", isTrue: true, explanation: "Getters are public methods that return the value of private instance variables." },
    { id: "rf-6", statement: "Public members are accessible from any class in any package.", isTrue: true, explanation: "public is the least restrictive access level." },
    { id: "rf-7", statement: "'this' is required whenever accessing an instance variable.", isTrue: false, explanation: "'this' is only required when there is a naming conflict between a parameter and an instance variable." },
    { id: "rf-8", statement: "Encapsulation is achieved by making fields private and providing public getters/setters.", isTrue: true, explanation: "This is the standard Java encapsulation pattern." },
    { id: "rf-9", statement: "A class can have public fields without violating any Java rules.", isTrue: true, explanation: "It's syntactically valid but violates encapsulation best practices." },
    { id: "rf-10", statement: "Access modifiers can be applied to local variables.", isTrue: false, explanation: "Access modifiers (public, private, protected) apply only to class members, not local variables." },
  ],

  // ── Advanced OOC — Unit 2 ──

  "inheritance-basics": [
    { id: "rf-1", statement: "Java supports multiple inheritance through classes.", isTrue: false, explanation: "Java only supports multiple inheritance through interfaces, not classes." },
    { id: "rf-2", statement: "A subclass inherits all private members of its superclass.", isTrue: false, explanation: "Private members are NOT inherited. The subclass must use getters/setters to access them." },
    { id: "rf-3", statement: "The 'extends' keyword is used to implement inheritance.", isTrue: true, explanation: "'extends' establishes an IS-A (inheritance) relationship between classes." },
    { id: "rf-4", statement: "Method overriding changes the method signature.", isTrue: false, explanation: "Overriding keeps the same signature — only the implementation body changes." },
    { id: "rf-5", statement: "The super() call invokes the parent class constructor.", isTrue: true, explanation: "super() calls the superclass constructor to initialize inherited members." },
    { id: "rf-6", statement: "A final class can be extended.", isTrue: false, explanation: "A final class cannot be subclassed. Example: the String class is final." },
    { id: "rf-7", statement: "Inheritance promotes code reusability.", isTrue: true, explanation: "Common code in the parent class is shared by all child classes without rewriting." },
    { id: "rf-8", statement: "Hierarchical inheritance means a class has multiple parents.", isTrue: false, explanation: "Hierarchical: multiple children inherit from ONE parent. Multiple parents = multiple inheritance." },
    { id: "rf-9", statement: "The Object class is the ultimate superclass of all Java classes.", isTrue: true, explanation: "Every class in Java implicitly or explicitly extends java.lang.Object." },
    { id: "rf-10", statement: "super keyword can access parent class methods and fields.", isTrue: true, explanation: "super.method() calls the parent version of an overridden method." },
  ],
};
