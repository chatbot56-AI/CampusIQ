
/**
 * @fileOverview This file contains the finalized 2nd-year curriculum data for Computer Science.
 * It is used for seeding the database and for providing context to AI flows.
 */

export const FINALIZED_2ND_YEAR_CURRICULUM = [
  // SEMESTER III
  {
    id: 'discrete-math',
    name: 'Discrete Mathematical Structures',
    description: 'Foundational mathematics for computer science including logic, sets, and graph theory.',
    academicYear: '2',
    academicBranch: 'cse',
    academicSemester: '3',
  },
  {
    id: 'computer-networks',
    name: 'Computer Networks',
    description: 'Introduction to networking concepts and the physical layers of communication.',
    academicYear: '2',
    academicBranch: 'cse',
    academicSemester: '3',
  },
  {
    id: 'ooc',
    name: 'Object Oriented Concepts',
    description: 'Basic principles of object-oriented programming using C++ or Java.',
    academicYear: '2',
    academicBranch: 'cse',
    academicSemester: '3',
  },
  {
    id: 'cn-ip',
    name: 'Computer Networks and Internet Protocol',
    description: 'Detailed study of IP addressing, routing protocols, and internet architecture.',
    academicYear: '2',
    academicBranch: 'cse',
    academicSemester: '3',
  },
  {
    id: 'cloud-computing',
    name: 'Cloud Computing',
    description: 'Fundamentals of cloud infrastructure, service models (SaaS, PaaS, IaaS), and virtualization.',
    academicYear: '2',
    academicBranch: 'cse',
    academicSemester: '3',
  },
  {
    id: 'ipr',
    name: 'Intellectual Property Rights',
    description: 'Introduction to patents, copyrights, trademarks, and legal aspects of technology.',
    academicYear: '2',
    academicBranch: 'cse',
    academicSemester: '3',
  },
  
  // SEMESTER IV
  {
    id: 'automata-theory',
    name: 'Automata Theory',
    description: 'Study of abstract machines and formal languages, including DFA, NFA, and Context-Free Grammars.',
    academicYear: '2',
    academicBranch: 'cse',
    academicSemester: '4',
    units: [
      {
        id: 'at-u1',
        name: 'Regular Languages and Finite Automata',
        description: 'Foundational concepts of regular languages, expressions, and finite state machines.',
        order: 1,
        topics: [
          { id: 're-rl', name: 'Regular Expressions and Regular Languages', order: 1, subjectId: 'automata-theory', unitId: 'at-u1', content: 'Definition of regular expressions, their relationship with regular languages.' },
          { id: 'fa-intro', name: 'Finite Automata', order: 2, subjectId: 'automata-theory', unitId: 'at-u1', content: 'Introduction to Deterministic Finite Automata (DFA) and Non-deterministic Finite Automata (NFA).' },
        ]
      }
    ]
  },
  {
    id: 'advanced-ooc',
    name: 'Advanced Object-Oriented Concepts',
    description: 'In-depth exploration of Java programming, environment, and architecture.',
    academicYear: '2',
    academicBranch: 'cse',
    academicSemester: '4',
    units: [
      {
        id: 'aooc-u1',
        name: 'Fundamental Programming in Java',
        description: 'Java buzzwords, environment, program structure, syntax basics, and core OOP concepts.',
        order: 1,
        topics: [
          { 
            id: 'java-buzzwords', 
            name: 'The Java Buzzwords', 
            order: 1, 
            subjectId: 'advanced-ooc',
            unitId: 'aooc-u1',
            content: 'Java buzzwords describe the primary characteristics of the Java language.',
            explanation: `Java is defined by a set of characteristics often referred to as "Buzzwords".

1. Simple
Java is designed to be easy to learn and use. Its syntax is similar to C++, so programmers familiar with C/C++ can learn it easily. Java removes complicated features like pointers and multiple inheritance. It has automatic memory management through garbage collection, which reduces programming complexity.

2. Object-Oriented
Java is based on Object-Oriented Programming (OOP), meaning programs are built using objects and classes. Main OOP concepts: Encapsulation, Inheritance, Polymorphism, Abstraction.

3. Platform Independent
Java follows the principle “Write Once, Run Anywhere (WORA)”. Java programs are compiled into bytecode. This bytecode runs on the Java Virtual Machine.

4. Portable
Java programs can run on different platforms without modification. Java uses standard data types.

5. Secure
Java provides security through: No direct memory access (no pointers), Bytecode verification, and Secure class loading.

6. Robust
Java is considered strong and reliable. It reduces errors through exception handling and garbage collection.

7. Multithreaded
Java supports multithreading, which means running multiple tasks at the same time.

8. Architecture Neutral
Java is independent of computer hardware architecture.

9. High Performance
Java provides good performance using Just-In-Time (JIT) compilation.

10. Distributed
Java is designed for network-based and distributed applications.

11. Dynamic
Java is dynamic because it can adapt to changing environments.`,
            keyPoints: [
              "WORA: Write Once, Run Anywhere.",
              "Security: No pointers and secure class loading.",
              "Robustness: Automatic garbage collection and exception handling.",
              "Performance: Enhanced by JIT compiler."
            ],
            definitions: [
              { term: "WORA", definition: "Write Once, Run Anywhere." },
              { term: "JIT", definition: "Just-In-Time Compiler for runtime performance boost." }
            ],
            recallActivities: [
              { type: 'flashcard', front: 'What does WORA stand for?', back: 'Write Once, Run Anywhere' },
              { type: 'flashcard', front: 'Does Java support pointers?', back: 'No, Java removes pointers for security and simplicity.' }
            ]
          },
          { 
            id: 'jvm-jit-bytecode', 
            name: 'Java Environment: JVM, JIT & Byte Code', 
            order: 2, 
            subjectId: 'advanced-ooc',
            unitId: 'aooc-u1',
            content: 'JVM (Java Virtual Machine) executes Byte Code. JIT (Just-In-Time) compiler improves performance.',
            explanation: `The Java Environment explains how a program written in Java is compiled and executed on different systems. The main components of the Java environment are Bytecode, JVM, and JIT Compiler. These components work together to make Java platform independent.

1. Bytecode
Bytecode is the intermediate code generated after compiling a Java program.

How it works:
- A programmer writes Java code in a .java file.
- The Java compiler (javac) compiles this code.
- The compiler converts it into bytecode stored in a .class file.

Important points:
- Bytecode is not machine code.
- It is an intermediate code that can run on any system.
- Bytecode is executed by the Java Virtual Machine.

Example:
Hello.java  →  Compiler (javac)  →  Hello.class (Bytecode)

Advantage:
Because Java uses bytecode, the same program can run on different operating systems without rewriting the code.

2. JVM (Java Virtual Machine)
The Java Virtual Machine is a virtual machine that executes Java bytecode.

Functions of JVM:
- Converts bytecode into machine code that the computer understands.
- Provides a runtime environment for Java programs.
- Handles memory management and garbage collection.
- Ensures security and portability.

Key idea:
- Each operating system (Windows, Linux, macOS) has its own JVM implementation, but all JVMs can run the same Java bytecode.

Example:
- If a program is compiled on Windows, it can still run on Linux because the JVM interprets the same bytecode.

3. JIT (Just-In-Time) Compiler
The Just-In-Time Compiler is a component inside the Java Virtual Machine that improves performance.

How it works:
- Normally, JVM interprets bytecode line by line.
- The JIT compiler converts frequently used bytecode into native machine code during runtime.

Benefits:
- Faster execution of programs.
- Reduces repeated interpretation of bytecode.
- Improves overall performance of Java applications.

Simple idea:
- Without JIT → Bytecode interpreted every time.
- With JIT → Frequently used code converted once to machine code and reused.

How JVM, JIT, and Bytecode Work Together:
1. Write Java program (.java)
2. Compile using Java compiler → Bytecode (.class)
3. Bytecode is loaded into JVM
4. JVM interprets it
5. JIT compiler converts frequently used parts into machine code for faster execution

Flow Diagram:
Java Source Code (.java)
        ↓
Java Compiler (javac)
        ↓
Bytecode (.class)
        ↓
Java Virtual Machine (JVM)
        ↓
JIT Compiler
        ↓
Machine Code → Program Runs`,
            keyPoints: [
              "Bytecode is platform-independent intermediate code.",
              "JVM provides the runtime environment and executes bytecode.",
              "JIT compiler speeds up execution by compiling frequently used bytecode to native code."
            ],
            definitions: [
              { term: "Bytecode", definition: "Intermediate, platform-independent code produced by the Java compiler." },
              { term: "JVM", definition: "Java Virtual Machine; the environment that executes bytecode." }
            ],
            recallActivities: [
              { type: 'flashcard', front: 'Is Bytecode machine code?', back: 'No, it is intermediate code executed by the JVM.' },
              { type: 'flashcard', front: 'Which component converts bytecode to native code at runtime?', back: 'The JIT (Just-In-Time) Compiler.' }
            ]
          },
          { 
            id: 'java-program-structure', 
            name: 'Simple Java Program & Declaration Rules', 
            order: 3, 
            subjectId: 'advanced-ooc',
            unitId: 'aooc-u1',
            content: 'A simple Java program shows the basic structure of how a Java application is written and executed. It usually contains a class, main method, and statements.',
            explanation: `A simple Java program shows the basic structure of how a Java application is written and executed. It usually contains a class, main method, and statements.

1. Simple Java Program
Example program to print a message on the screen:

\`\`\`java
class Hello {
    public static void main(String[] args) {
        System.out.println("Hello World");
    }
}
\`\`\`

Output:
Hello World

2. Explanation of the Program
1. class Hello
Every Java program must have at least one class. Hello is the class name.

2. public static void main(String[] args)
This is the main method, which is the starting point of the program.

Meaning of each keyword:
| Keyword | Meaning |
|---|---|
| public | accessible from anywhere |
| static | method can run without creating an object |
| void | method does not return any value |
| main() | entry point of program execution |
| String[] args | command-line arguments |

3. System.out.println()
Used to display output on the screen. println prints the text and moves to the next line.

3. Declaration Rules in Java
Declaration rules define how classes, variables, and methods should be written in Java.

1. Class Declaration Rules
- A Java program must contain at least one class.
- Class names should start with a capital letter (convention).
- If a class is public, the file name must match the class name.
- A Java file can contain multiple classes, but only one public class.

Example:
\`\`\`java
class Student {
}
\`\`\`

2. Variable Declaration Rules
Variables store data.
Syntax: dataType variableName;

Example:
\`\`\`java
int age;
String name;
\`\`\`

Rules:
- Cannot start with a number
- Cannot contain spaces
- Cannot use Java keywords
- Java is case-sensitive

Invalid examples:
- int 1age;
- int class;

3. Method Declaration Rules
Methods perform tasks inside a class.
Syntax:
\`\`\`java
returnType methodName() {
    // code
}
\`\`\`

Example:
\`\`\`java
void display() {
    System.out.println("Hello");
}
\`\`\`

Rules:
- Method name should start with a lowercase letter (convention).
- Must include parentheses ().
- Must specify a return type.

4. Identifier Rules
Identifiers are names used for classes, variables, and methods.

Rules:
- Can contain letters, digits, _ (underscore), $
- Cannot start with a digit
- Cannot contain spaces
- Cannot be Java keywords

Example of valid identifiers:
- studentName
- total_marks
- price1

Summary
A simple program in Java contains:
- A class
- The main() method
- Output statements

Important declaration rules apply to:
- Class names
- Variables
- Methods
- Identifiers

These rules ensure that Java programs are correct, readable, and easy to maintain.`,
            keyPoints: [
              "The main() method is the required starting point of any Java application.",
              "Class names should follow PascalCase (start with a capital letter).",
              "Identifiers are case-sensitive and cannot start with numbers.",
              "Every statement must end with a semicolon (;)."
            ],
            definitions: [
              { term: "Identifier", definition: "A name given to a variable, method, or class in Java." },
              { term: "Main Method", definition: "The entry point where program execution begins." }
            ],
            recallActivities: [
              { type: 'flashcard', front: 'What is the entry point of a Java program?', back: 'The main() method.' },
              { type: 'flashcard', front: 'How should class names start by convention?', back: 'With a capital letter.' },
              { type: 'flashcard', front: 'Can an identifier start with a digit?', back: 'No.' }
            ]
          },
          {
            id: 'java-basic-syntax',
            name: 'Java Basic Syntax',
            order: 4,
            subjectId: 'advanced-ooc',
            unitId: 'aooc-u1',
            content: 'Fundamental rules for writing Java programs, including case sensitivity, identifiers, and keywords.',
            explanation: `Basic syntax refers to the fundamental rules used to write programs in Java. These rules define how classes, methods, variables, and statements should be written so that the program can compile and run correctly.

1. Case Sensitivity
Java is case-sensitive, which means uppercase and lowercase letters are treated differently.
Example:
\`\`\`java
int number = 10;
int Number = 20;
\`\`\`
Here number and Number are different variables.

2. Class Names
Every Java program must have at least one class. Class names usually start with a capital letter. If the class is public, the file name must match the class name.

3. Main Method
The main() method is the starting point of a Java program.
Example: \`public static void main(String[] args)\`
- public → Accessible everywhere
- static → No object required to call it
- void → Does not return any value
- main() → Entry point of the program
- String[] args → Command line arguments

4. Program Statements
Every statement in Java must end with a semicolon ( ; ).
Example:
\`\`\`java
int a = 10;
System.out.println(a);
\`\`\`

5. Blocks of Code
A block of code in Java is written inside curly braces { }.
Curly braces are used for: Classes, Methods, Loops, and Conditions.

6. Comments in Java
Comments are used to explain code and are ignored by the compiler.
- Single-line: // This is a comment
- Multi-line: /* This is a multi-line comment */

7. Identifiers
Identifiers are the names given to variables, methods, and classes.
Rules:
- Can include letters, digits, _ and $
- Cannot start with a number
- Cannot be a Java keyword
- Cannot contain spaces

8. Java Keywords
Keywords are reserved words in Java that have special meaning and cannot be used as identifiers.
Example (invalid): \`int class = 5; // error\`

9. Whitespace in Java
Whitespace includes spaces, tabs, and new lines. Java ignores extra whitespace, but it improves code readability.

10. Simple Java Program Example
\`\`\`java
class Hello {
    public static void main(String[] args) {
        System.out.println("Welcome to Java");
    }
}
\`\`\`
Output:
Welcome to Java`,
            keyPoints: [
              "Java is strictly case-sensitive.",
              "Statements end with a semicolon.",
              "Identifiers cannot start with a digit.",
              "Keywords are reserved and cannot be used as names."
            ],
            definitions: [
              { term: "Semicolon", definition: "Used to terminate a statement in Java." },
              { term: "Keyword", definition: "A reserved word with special meaning in the language." }
            ],
            recallActivities: [
              { type: 'flashcard', front: 'How do you end a statement in Java?', back: 'With a semicolon (;).' },
              { type: 'flashcard', front: 'How do you write a single-line comment?', back: 'Using double slashes (//).' }
            ]
          },
          {
            id: 'strings-control-flow',
            name: 'Strings and Control Flow',
            order: 5,
            subjectId: 'advanced-ooc',
            unitId: 'aooc-u1',
            content: 'Strings and Control Flow in Java. Strings deal with text data, while Control Flow decides how a program executes step-by-step.',
            explanation: `Strings and Control Flow in Java

These are two important concepts in Java programming. Strings deal with text data, while Control Flow decides how a program executes step-by-step.

1. Strings in Java
A String is a sequence of characters used to store text such as names, messages, or sentences.

Example:
\`\`\`java
String name = "Rahul";
String message = "Welcome to Java";
\`\`\`

Here:
- String → data type for text
- "Rahul" and "Welcome to Java" → string values

Example Program
\`\`\`java
class StringExample {
    public static void main(String[] args) {
        String name = "Rahul";
        System.out.println("Hello " + name);
    }
}
\`\`\`

Output:
Hello Rahul

Common String Methods
Java provides many built-in methods for working with strings.

| Method | Purpose | Example |
|---|---|---|
| length() | Finds number of characters | "Java".length() → 4 |
| toUpperCase() | Converts to uppercase | "java".toUpperCase() → JAVA |
| toLowerCase() | Converts to lowercase | "JAVA".toLowerCase() → java |
| charAt() | Returns character at index | "Java".charAt(1) → a |
| equals() | Compares two strings | "Java".equals("Java") |

Example:
\`\`\`java
String text = "Java Programming";
System.out.println(text.length());
\`\`\`

2. Control Flow in Java
Control Flow determines the order in which statements are executed in a program.
In Java there are three main types of control flow.

1. Decision Making Statements
These statements allow the program to make decisions.

if Statement
\`\`\`java
int age = 18;
if(age >= 18) {
    System.out.println("Eligible to vote");
}
\`\`\`

if-else Statement
\`\`\`java
int number = 5;
if(number % 2 == 0) {
    System.out.println("Even number");
} else {
    System.out.println("Odd number");
}
\`\`\`

switch Statement
Used when there are multiple conditions.
\`\`\`java
int day = 2;
switch(day) {
    case 1:
        System.out.println("Monday");
        break;
    case 2:
        System.out.println("Tuesday");
        break;
    default:
        System.out.println("Invalid day");
}
\`\`\`

2. Looping Statements
Loops repeat a block of code multiple times.

for Loop
\`\`\`java
for(int i = 1; i <= 5; i++) {
    System.out.println(i);
}
\`\`\`

while Loop
\`\`\`java
int i = 1;
while(i <= 5) {
    System.out.println(i);
    i++;
}
\`\`\`

do-while Loop
\`\`\`java
int i = 1;
do {
    System.out.println(i);
    i++;
} while(i <= 5);
\`\`\`

3. Jump Statements
Jump statements control the flow by skipping or stopping execution.

break
Stops the loop.
\`\`\`java
for(int i = 1; i <= 5; i++) {
    if(i == 3)
        break;
    System.out.println(i);
}
\`\`\`

continue
Skips the current iteration.
\`\`\`java
for(int i = 1; i <= 5; i++) {
    if(i == 3)
        continue;
    System.out.println(i);
}
\`\`\`

✅ Summary
Strings:
- Used to store and manipulate text.
- Provide many built-in methods like length(), equals(), charAt().

Control Flow:
- Controls how a program runs:
- Decision statements → if, if-else, switch
- Loops → for, while, do-while
- Jump statements → break, continue`,
            keyPoints: [
              "Strings are objects for storing sequences of characters.",
              "Control flow includes decision-making (if, switch), loops (for, while), and jump statements.",
              "The do-while loop is guaranteed to execute at least once."
            ],
            definitions: [
              { term: "String", definition: "A sequence of characters used to store text." },
              { term: "Control Flow", definition: "The logic that governs the order of statement execution." }
            ],
            recallActivities: [
              { type: 'flashcard', front: 'Which loop executes at least once?', back: 'The do-while loop.' },
              { type: 'fill_in_the_blank', sentence: 'The __BLANK__ method is used to compare two strings for equality.', answer: 'equals()' }
            ]
          },
          {
            id: 'arrays-scanner',
            name: 'Arrays and Scanner',
            order: 6,
            subjectId: 'advanced-ooc',
            unitId: 'aooc-u1',
            content: 'Arrays store multiple values of the same type, while Scanner is used to take input from the user.',
            explanation: `Arrays and the Scanner class are important concepts in Java. Arrays store multiple values of the same type, while Scanner is used to take input from the user.

1. Arrays in Java
An array is a collection of elements of the same data type stored in a single variable.

Example: Instead of creating many variables like int a1, a2, a3, a4, we can store them in one array.

Syntax
dataType[] arrayName;

Example:
\`\`\`java
int[] numbers;
\`\`\`

Declaring and Initializing an Array
Method 1
\`\`\`java
int[] numbers = new int[5];
\`\`\`
This creates an array that can store 5 integers.

Method 2
\`\`\`java
int[] numbers = {10, 20, 30, 40, 50};
\`\`\`
This directly stores values in the array.

Accessing Array Elements
Each element in an array has an index number starting from 0.

Example:
\`\`\`java
int[] numbers = {10, 20, 30};
System.out.println(numbers[0]); 
System.out.println(numbers[1]);
\`\`\`

Output:
10
20

Example Program Using Array
\`\`\`java
class ArrayExample {
    public static void main(String[] args) {
        int[] marks = {80, 85, 90, 75, 88};

        for(int i = 0; i < marks.length; i++) {
            System.out.println(marks[i]);
        }
    }
}
\`\`\`

Here:
- marks.length gives the size of the array.
- The for loop prints all elements.

2. Scanner Class in Java
The Scanner class is used to take input from the user through the keyboard. It belongs to the java.util package.

Import Statement
\`\`\`java
import java.util.Scanner;
\`\`\`

Creating a Scanner Object
\`\`\`java
Scanner sc = new Scanner(System.in);
\`\`\`

Here:
- sc is the object name.
- System.in means input from keyboard.

Common Scanner Methods
| Method | Purpose |
|---|---|
| nextInt() | Read integer input |
| nextDouble() | Read decimal number |
| next() | Read a single word |
| nextLine() | Read a full sentence |
| nextBoolean() | Read boolean value |

Example Program Using Scanner
\`\`\`java
import java.util.Scanner;

class InputExample {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        System.out.println("Enter your name:");
        String name = sc.nextLine();

        System.out.println("Enter your age:");
        int age = sc.nextInt();

        System.out.println("Name: " + name);
        System.out.println("Age: " + age);
    }
}
\`\`\`

Example Output:
Enter your name:
Rahul
Enter your age:
20
Name: Rahul
Age: 20

Using Scanner with Arrays Example
\`\`\`java
import java.util.Scanner;

class ArrayInput {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int[] numbers = new int[3];

        for(int i = 0; i < 3; i++) {
            System.out.println("Enter number:");
            numbers[i] = sc.nextInt();
        }

        for(int i = 0; i < 3; i++) {
            System.out.println(numbers[i]);
        }
    }
}
\`\`\`

This program:
- Takes 3 numbers from the user
- Stores them in an array
- Prints the numbers

✅ Summary
Arrays:
- Store multiple values of the same type.
- Index starts from 0.
- Access elements using arrayName[index].

Scanner:
- Used for user input.
- Must import java.util.Scanner.
- Provides methods like nextInt(), nextLine(), nextDouble().`,
            keyPoints: [
              "Arrays store multiple values of the same data type.",
              "Array indices are zero-based (0 to length-1).",
              "Scanner class is part of the java.util package."
            ],
            definitions: [
              { term: "Array", definition: "A collection of elements of the same data type stored in contiguous memory." },
              { term: "Scanner", definition: "A Java utility class used to read user input." }
            ],
            recallActivities: [
              { type: 'flashcard', front: 'What is the starting index of an array in Java?', back: '0' },
              { type: 'fill_in_the_blank', sentence: 'To read a full line of text, we use the __BLANK__ method of the Scanner class.', answer: 'nextLine()' }
            ]
          },
          {
            id: 'oop-concepts-intro',
            name: 'Introduction to OOP Concepts',
            order: 7,
            subjectId: 'advanced-ooc',
            unitId: 'aooc-u1',
            content: 'Object-Oriented Programming (OOP) is a programming approach where software is designed using objects and classes.',
            explanation: `Introduction to OOP Concepts in Java

Object-Oriented Programming (OOP) is a programming approach where software is designed using objects and classes.
Instead of focusing only on functions, OOP organizes programs around data (objects) and the methods that operate on that data.

This approach helps in creating programs that are easy to manage, reusable, and secure.

1. Class
A class is a blueprint or template used to create objects.
It defines the properties (variables) and behaviors (methods) of objects.

Example:
\`\`\`java
class Student {
    int id;
    String name;

    void display() {
        System.out.println(id + " " + name);
    }
}
\`\`\`

Here:
- Student → class name
- id, name → variables (data members)
- display() → method

2. Object
An object is an instance of a class.
It represents a real-world entity and is used to access class members.

Example:
\`\`\`java
Student s1 = new Student();
\`\`\`

Here:
- s1 → object
- new → keyword used to create an object

Example Program:
\`\`\`java
class Student {
    int id = 101;
    String name = "Rahul";

    void display() {
        System.out.println(id + " " + name);
    }

    public static void main(String[] args) {
        Student s1 = new Student();
        s1.display();
    }
}
\`\`\`

Output:
101 Rahul

3. Main OOP Concepts
OOP in Java is mainly based on four important principles.

1. Encapsulation
Encapsulation means combining data and methods into a single unit (class) and protecting the data from outside access.

Example:
\`\`\`java
class Student {
    private int marks;

    public void setMarks(int m) {
        marks = m;
    }

    public int getMarks() {
        return marks;
    }
}
\`\`\`

Benefit:
- Provides data security
- Controls how data is accessed.

2. Inheritance
Inheritance allows one class to acquire properties and methods from another class.
It helps in code reuse.

Example:
\`\`\`java
class Animal {
    void eat() {
        System.out.println("Animal eats");
    }
}

class Dog extends Animal {
    void bark() {
        System.out.println("Dog barks");
    }
}
\`\`\`

Here:
- Dog inherits from Animal.

3. Polymorphism
Polymorphism means one method having multiple forms.

Example:
\`\`\`java
class Addition {
    int add(int a, int b) {
        return a + b;
    }

    int add(int a, int b, int c) {
        return a + b + c;
    }
}
\`\`\`

Here:
- The same method add() works in different ways depending on parameters.

4. Abstraction
Abstraction means hiding unnecessary details and showing only important features.

Example:
\`\`\`java
abstract class Shape {
    abstract void draw();
}
\`\`\`

Abstraction can be implemented using:
- Abstract classes
- Interfaces

Advantages of OOP
- Code reusability
- Better program organization
- Easier maintenance
- Improved data security
- Faster development

✅ Summary
Object-Oriented Programming in Java is based on:
- Class
- Object
- Encapsulation
- Inheritance
- Polymorphism
- Abstraction

These concepts help developers build structured, reusable, and efficient programs.`,
            keyPoints: [
              "Class is a blueprint; Object is an instance.",
              "Encapsulation wraps data and methods for security.",
              "Inheritance promotes code reusability.",
              "Polymorphism allows one action with different forms.",
              "Abstraction hides complexity and shows essential features."
            ],
            definitions: [
              { term: "Class", definition: "A blueprint or template for objects." },
              { term: "Object", definition: "An instance of a class." },
              { term: "Encapsulation", definition: "Wrapping data and methods in a single unit." },
              { term: "Inheritance", definition: "Mechanism to acquire properties from another class." },
              { term: "Polymorphism", definition: "Ability of a method to take multiple forms." },
              { term: "Abstraction", definition: "Hiding implementation details and showing functionality." }
            ],
            recallActivities: [
              { type: 'flashcard', front: 'What are the 4 pillars of OOP?', back: 'Encapsulation, Inheritance, Polymorphism, Abstraction.' },
              { type: 'flashcard', front: 'Which concept is used for code reusability?', back: 'Inheritance.' }
            ]
          },
          {
            id: 'defining-members',
            name: 'Defining Members',
            order: 8,
            subjectId: 'advanced-ooc',
            unitId: 'aooc-u1',
            content: 'In Java, members are the components that belong to a class. These members define the data and behavior of objects created from that class.',
            explanation: `Defining Members in Java

In Java, members are the components that belong to a class. These members define the data and behavior of objects created from that class.
In simple terms, class members describe what an object has and what it can do.

The main members of a class are:
- Variables (Data Members)
- Methods (Member Functions)
- Constructors
- Blocks

1. Data Members (Variables)
Data members are variables declared inside a class. They store the data or attributes of an object.

Example:
\`\`\`java
class Student {
    int id;
    String name;
}
\`\`\`
Here id and name are data members.

Example:
\`\`\`java
class Student {
    int id = 101;
    String name = "Rahul";
}
\`\`\`
These variables hold information about the object.

2. Member Methods
Member methods are functions defined inside a class that perform specific tasks.

Example:
\`\`\`java
class Student {
    int id = 101;
    String name = "Rahul";

    void display() {
        System.out.println(id + " " + name);
    }
}
\`\`\`
Here display() is a member method. Methods are used to access and modify data members.

3. Constructors
A constructor is a special method used to initialize objects.

Characteristics:
- Has the same name as the class
- Does not have a return type

Example:
\`\`\`java
class Student {
    int id;
    String name;

    Student() {
        id = 101;
        name = "Rahul";
    }
}
\`\`\`
Here Student() is a constructor. It runs automatically when an object is created.

4. Initialization Blocks
Java allows blocks of code inside a class that run when objects are created.

Example:
\`\`\`java
class Example {
    {
        System.out.println("Object created");
    }
}
\`\`\`
This block runs whenever an object of the class is created.

Example Program Showing Class Members
\`\`\`java
class Student {
    int id;
    String name;

    Student(int i, String n) {
        id = i;
        name = n;
    }

    void display() {
        System.out.println(id + " " + name);
    }

    public static void main(String[] args) {
        Student s1 = new Student(101, "Rahul");
        s1.display();
    }
}
\`\`\`

Output:
101 Rahul

Summary
In Java, class members define the structure and behavior of objects.

Main members include:
| Member | Purpose |
|---|---|
| Data Members | Store object data |
| Methods | Perform operations |
| Constructors | Initialize objects |
| Blocks | Execute code during initialization |

These members help organize programs and implement object-oriented programming concepts effectively.`,
            keyPoints: [
              "Class members include variables, methods, constructors, and blocks.",
              "Data members store the state of an object.",
              "Member methods define behavior."
            ],
            definitions: [
              { term: "Data Member", definition: "A variable declared within a class." },
              { term: "Constructor", definition: "A special member used to initialize objects." }
            ],
            recallActivities: [
              { type: 'flashcard', front: 'Does a constructor have a return type?', back: 'No, constructors do not have a return type.' }
            ]
          },
          {
            id: 'constructor-info-passing',
            name: 'Constructors and Information Passing',
            order: 9,
            subjectId: 'advanced-ooc',
            unitId: 'aooc-u1',
            content: 'Constructors and information passing are important concepts in Java used to initialize objects and transfer data between methods or classes.',
            explanation: `Constructors and Information Passing in Java

Constructors and information passing are important concepts in Java used to initialize objects and transfer data between methods or classes.

1. Constructors in Java
A constructor is a special method used to initialize objects when they are created.

Characteristics of Constructors
- The name of the constructor must be the same as the class name.
- It does not have a return type.
- It is automatically called when an object is created.
- It is used to assign initial values to object variables.

Example of Constructor
\`\`\`java
class Student {
    int id;
    String name;

    Student() {
        id = 101;
        name = "Rahul";
    }

    void display() {
        System.out.println(id + " " + name);
    }

    public static void main(String[] args) {
        Student s1 = new Student();
        s1.display();
    }
}
\`\`\`

Output:
101 Rahul

Here: Student() is a constructor. It assigns values to id and name.

Types of Constructors
1. Default Constructor
A constructor with no parameters is called a default constructor.

Example:
\`\`\`java
class Example {
    Example() {
        System.out.println("Constructor called");
    }
}
\`\`\`

2. Parameterized Constructor
A constructor that accepts parameters to initialize variables.

Example:
\`\`\`java
class Student {
    int id;
    String name;

    Student(int i, String n) {
        id = i;
        name = n;
    }

    void display() {
        System.out.println(id + " " + name);
    }
}
\`\`\`

Object creation:
\`\`\`java
Student s1 = new Student(101, "Rahul");
\`\`\`

Output:
101 Rahul

2. Information Passing in Java
Information passing means sending data between methods or objects.
In Java, information can be passed using parameters.

Passing Information to Methods
Example:
\`\`\`java
class Addition {
    void add(int a, int b) {
        int sum = a + b;
        System.out.println(sum);
    }

    public static void main(String[] args) {
        Addition obj = new Addition();
        obj.add(10, 20);
    }
}
\`\`\`

Output:
30

Here:
- 10 and 20 are passed as arguments.
- a and b are parameters.

Pass by Value in Java
In Java, information is passed using pass by value.
This means:
- A copy of the variable value is passed to the method.
- The original value does not change.

Example:
\`\`\`java
class Test {
    void change(int x) {
        x = 50;
    }

    public static void main(String[] args) {
        int num = 10;
        Test t = new Test();
        t.change(num);
        System.out.println(num);
    }
}
\`\`\`

Output:
10

Even though x becomes 50 inside the method, num remains 10.

Summary
Constructors:
- Special methods used to initialize objects.
- Called automatically when an object is created.
- Types: Default constructor, Parameterized constructor.

Information Passing:
- Data is passed between methods using parameters and arguments.
- Java uses pass-by-value for passing information.

These concepts help manage object initialization and communication between program components in Java.`,
            keyPoints: [
              "Constructors share the class name and have no return type.",
              "Parameterized constructors allow custom initialization.",
              "Java uses pass-by-value for passing information."
            ],
            definitions: [
              { term: "Constructor", definition: "A block of code called when an object is instantiated." },
              { term: "Pass by Value", definition: "A mechanism where a copy of the actual parameter's value is passed." }
            ],
            recallActivities: [
              { type: 'flashcard', front: 'What is a Parameterized Constructor?', back: 'A constructor that accepts arguments to initialize an object.' },
              { type: 'fill_in_the_blank', sentence: 'In Java, information is passed between methods using __BLANK__.', answer: 'pass by value' }
            ]
          },
          {
            id: 'access-control-this',
            name: 'Access Control and this Keyword',
            order: 10,
            subjectId: 'advanced-ooc',
            unitId: 'aooc-u1',
            content: 'Access control and the this keyword are important concepts used in Java to manage visibility of class members and refer to the current object.',
            explanation: `Access Control and the this Keyword in Java

Access control and the this keyword are important concepts used in Java to manage visibility of class members and refer to the current object.

1. Access Control in Java
Access control determines which parts of a program can access variables, methods, and classes. Java uses access modifiers to control visibility.

Main Access Modifiers
| Modifier | Accessibility |
|---|---|
| private | Accessible only within the same class |
| default (no modifier) | Accessible within the same package |
| protected | Accessible within the same package and subclasses |
| public | Accessible from anywhere |

1. Private Access Modifier
Members declared as private can be accessed only inside the same class.

Example:
\`\`\`java
class Student {
    private int marks;

    void setMarks(int m) {
        marks = m;
    }

    void display() {
        System.out.println(marks);
    }
}
\`\`\`
Here marks cannot be accessed outside the class.

2. Default Access Modifier
If no modifier is specified, it becomes default access. Accessible only within the same package.

Example:
\`\`\`java
class Example {
    int number = 10;
}
\`\`\`

3. Protected Access Modifier
Accessible within the same package. Also accessible in subclasses.

Example:
\`\`\`java
class Animal {
    protected void eat() {
        System.out.println("Animal eats");
    }
}
\`\`\`

4. Public Access Modifier
Members declared public can be accessed from any class and any package.

Example:
\`\`\`java
public class Test {
    public void show() {
        System.out.println("Public method");
    }
}
\`\`\`

2. The this Keyword
The this keyword refers to the current object of the class. It is used when class variables and method parameters have the same name.

Example of this Keyword
\`\`\`java
class Student {
    int id;
    String name;

    Student(int id, String name) {
        this.id = id;
        this.name = name;
    }

    void display() {
        System.out.println(id + " " + name);
    }
}
\`\`\`
Explanation:
- this.id refers to the instance variable.
- id refers to the constructor parameter.

Uses of this Keyword
- Refer to the current class variable
- Call current class method
- Call another constructor of the same class
- Pass the current object as a parameter

Example: Calling a Method Using this
\`\`\`java
class Test {
    void display() {
        System.out.println("Hello");
    }

    void show() {
        this.display();
    }
}
\`\`\`
Here this.display() calls the current class method.

Summary
Access Control:
- Controls who can access class members.
- Access modifiers include: private, default, protected, public.

this Keyword:
- Refers to the current object of a class.
- Used to avoid confusion between instance variables and parameters.
- Helps in calling methods and constructors within the same class.

These features help maintain security, clarity, and proper structure in programs written in Java.`,
            keyPoints: [
              "Access modifiers define visibility: public, protected, private, and default.",
              "The 'this' keyword refers to the current object instance.",
              "Use 'this' to resolve naming conflicts between instance variables and parameters."
            ],
            definitions: [
              { term: "Access Modifier", definition: "A keyword used to set the visibility level of classes, methods, and variables." },
              { term: "this", definition: "A reserved keyword that acts as a reference to the current object." }
            ],
            recallActivities: [
              { type: 'flashcard', front: 'Which modifier makes a member accessible only within its own class?', back: 'private' },
              { type: 'flashcard', front: 'When is the this keyword commonly used?', back: 'When a method parameter has the same name as an instance variable.' }
            ]
          }
        ]
      },
      {
        id: 'aooc-u2',
        name: 'Inheritance, Packages and Exceptions',
        description: 'Advanced features of Java including code reuse, organizational units, and error handling.',
        order: 2,
        topics: [
          {
            id: 'inheritance-basics',
            name: 'Basics of Inheritance',
            order: 1,
            subjectId: 'advanced-ooc',
            unitId: 'aooc-u2',
            content: 'Basics of Inheritance in Java. Inheritance is a feature of Object-Oriented Programming where one class acquires the properties (variables) and methods of another class.',
            explanation: `Basics of Inheritance in Java

Inheritance is a feature of Object-Oriented Programming where one class acquires the properties (variables) and methods of another class. It allows a new class to reuse the code of an existing class, making programs more efficient and organized.

### 1. Key Concepts
In inheritance, two classes are involved:
- **Superclass (Parent Class):** The class whose properties are inherited.
- **Subclass (Child Class):** The class that inherits properties from another class.

The subclass can:
- Use all accessible variables and methods of the superclass.
- Add its own variables and methods.
- Modify the behavior of inherited methods (Method Overriding).

This helps in creating hierarchical relationships between classes.

### 2. Basic Syntax
The \`extends\` keyword is used to indicate that a class is inheriting from another class.

\`\`\`java
class ParentClass {
    // properties and methods
}

class ChildClass extends ParentClass {
    // additional properties and methods
}
\`\`\`

### 3. Example Program
\`\`\`java
class Animal {
    void eat() {
        System.out.println("Animal eats food");
    }
}

class Dog extends Animal {
    void bark() {
        System.out.println("Dog barks");
    }

    public static void main(String[] args) {
        Dog d = new Dog();
        d.eat(); // Inherited method
        d.bark(); // Own method
    }
}
\`\`\`

**Output:**
Animal eats food
Dog barks

### 4. Advantages of Inheritance
| Advantage | Description |
|---|---|
| Code Reusability | Existing code can be reused. |
| Maintainability | Easier to update and manage programs. |
| Extensibility | New features can be added without modifying existing code. |
| Structure | Classes can be organized in hierarchical form. |

### 5. Types of Inheritance in Java
1. **Single Inheritance:** One class inherits from one parent class.
2. **Multilevel Inheritance:** A class inherits from another class, which itself inherits from another.
3. **Hierarchical Inheritance:** Multiple classes inherit from the same parent class.

*Note: Multiple inheritance using classes is not supported in Java, but it can be achieved using interfaces.*

✅ Summary
Inheritance in Java allows one class to reuse the properties and methods of another class. It helps reduce code duplication, improve maintainability, and support hierarchical relationships between classes.`,
            keyPoints: [
              "Implemented using the extends keyword.",
              "Promotes code reusability.",
              "Represents an IS-A relationship.",
              "Supports method overriding."
            ],
            definitions: [
              { term: "Superclass", definition: "The class whose properties are inherited (Parent class)." },
              { term: "Subclass", definition: "The class that inherits properties from another class (Child class)." },
              { term: "extends", definition: "The keyword used to create an inheritance relationship." }
            ],
            recallActivities: [
              { type: 'flashcard', front: 'Which keyword is used for inheritance in Java?', back: 'extends' },
              { type: 'flashcard', front: 'What is the relationship represented by inheritance?', back: 'IS-A relationship' }
            ]
          }
        ]
      }
    ]
  }
];

export function findTopicById(topicId: string) {
  for (const subject of FINALIZED_2ND_YEAR_CURRICULUM) {
    if (subject.units) {
      for (const unit of subject.units) {
        if (unit.topics) {
          const topic = unit.topics.find(t => t.id === topicId);
          if (topic) return topic;
        }
      }
    }
  }
  return null;
}

export function findTopicDetails(topicId: string) {
  for (const subject of FINALIZED_2ND_YEAR_CURRICULUM) {
    if (subject.units) {
      for (const unit of subject.units) {
        if (unit.topics) {
          const topic = unit.topics.find(t => t.id === topicId);
          if (topic) return { topic, unitId: unit.id, subjectId: subject.id };
        }
      }
    }
  }
  return null;
}

export function getSubjectTopicCount(subjectId: string): number {
  const subject = FINALIZED_2ND_YEAR_CURRICULUM.find(s => s.id === subjectId);
  if (!subject || !subject.units) return 0;
  let count = 0;
  for (const unit of subject.units) {
    if (unit.topics) {
      count += unit.topics.length;
    }
  }
  return count;
}

export function getTopicIdsForSubject(subjectId: string): string[] {
  const subject = FINALIZED_2ND_YEAR_CURRICULUM.find(s => s.id === subjectId);
  if (!subject || !subject.units) return [];
  const topicIds: string[] = [];
  for (const unit of subject.units) {
    if (unit.topics) {
      for (const topic of unit.topics) {
        topicIds.push(topic.id);
      }
    }
  }
  return topicIds;
}
