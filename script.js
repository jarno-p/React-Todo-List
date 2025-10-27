/**
 * Repräsentiert eine Aufgabe.
 */
class Todo {
    /**
     * Erstellt ein neues Todo-Objekt.
     *
     * @param {string} title - Der Titel der Aufgabe.
     * @param {string} description - Die Beschreibung der Aufgabe.
     */
    constructor(title, description) {
        this.title = title;
        this.description = description;
        this.completed = false;
    }
}



/**
 * Custom Hook, der die Todo-Liste und eine Funktion zum Aktualisieren dieser bereitstellt.
 * 
 * Der Hook kümmert sich automatisch darum, die Todos im LocalStorage zu speichern
 * und beim Laden der Seite wiederherzustellen.
 *
 * @hook
 * @returns {Object} Ein Objekt mit der Todo-Liste und der Setter-Funktion.
 * @returns {Todo[]} return.todos - Aktuelle Liste der Todos.
  * @returns {function(Todo[] | function(Todo[]): Todo[])} return.setTodos
 *   Funktion zum Aktualisieren der Todos.
 *   Kann ein neues Array übergeben bekommen **oder** einen Callback `(prevTodos) => newTodos`.
 */
function useTodos(){

    // Liste der Todos
    const [todos, setTodos] = React.useState([]);

    // Beim ersten Mount Todos aus LocalStorage laden
    React.useEffect(() => {
        const storedTodos = localStorage.getItem("todos");
        if(storedTodos) setTodos(JSON.parse(storedTodos));
    
    }, []); //keine Abhängigkeit => nur beim ersten Mount

    // Aktuelle Todos speichern wenn die Seite geschlossen wird
    React.useEffect(() => {
        // handler
        const storeTodos = () => {
            localStorage.setItem("todos", JSON.stringify(todos));
        };

        // handler ausführen wenn Seite geschlossen oder refreshed wird
        window.addEventListener("beforeunload", storeTodos);
        
        // Event beim unmount entfernen
        return () => {
            window.removeEventListener("beforeunload", storeTodos);
        }
    }, [todos]); // Abhängig von aktueller Todo Liste


    return {todos, setTodos}
}



/**
 * Dialog Komponente mit Formular um einen Todo zu erstellen.
 * 
 * @component
 * 
 * @param {Object} props - Die Eigenschaften der Dialogkomponente.
 * @param {boolean} props.isOpen - Ob der Dialog sichtbar sein soll.
 * @param {(todo: Todo) => void} props.onSubmit
 *  Callback, der beim Absenden des Formulars aufgerufen wird.
 *  Erhält das neue Todo-Objekt als Argument.
 * @param {Function} props.onClose - Callback, wenn der Dialog geschlossen werden soll.
*/
function TodoDialog({
    isOpen,
    onSubmit,
    onClose
}) {

    // Referenz auf dialog html element
    const dialogRef = React.useRef(null);
    
    // Zustände der Textfelder
    const [title, setTitle] = React.useState("");
    const [description, setDescription] = React.useState("");

    // Wenn sich isOpen ändert: dialog Element zeigen oder verstecken
    React.useEffect(() => {
        dialogRef.current[isOpen ? "showModal" : "close"]();
    }, [isOpen]);

    // Wenn gespeichert wird: submit Callback mit neuem Todo und Felder zurücksetzen
    const handleSubmit = () => {
        onSubmit(new Todo(title, description));
        setTitle("");
        setDescription("");
        onClose();
    }

    // Wenn Dialog geschlossen wird: Felder zurücksetzen
    const handleClose = () => {
        setTitle("");
        setDescription("");
        onClose();
    }

    return (
        <dialog ref={dialogRef} onClose={handleClose}>
            <h2>📝 Aufgabe erstellen</h2>
            <div>
                <input
                    type="text"
                    placeholder="Titel*"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                />
                <br />
                <textarea
                    rows="5"
                    placeholder="Beschreibung"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                />
            </div>
            <div style={{display: "flex", justifyContent: "space-between"}}>
                <button
                    disabled={title == ""}
                    onClick={handleSubmit}
                >
                    Hinzufügen
                </button>
                <button onClick={handleClose}>Schließen</button>
            </div>
        </dialog>
    )
}



/**
 * Komponente welche ein Todo rendert
 * 
 * @component
 * 
 * @param {Object} props - Eigenschaften der TodoItem Komponente
 * @param {Todo} props.data - Todo-Daten
 * @param {(completed: boolean) => void} props.onCompletedChange
 *  Callback, der aufgerufen wird wenn das Todo als abgeschlossen oder nicht
 *  mehr abgeschlossen markiert wird
 * @param {() => void} props.onDelete - Callback, der aufgerufen wird wenn das Todo gelöscht werden soll
 */
function TodoItem({
    data,
    onCompletedChange,
    onDelete
}){

    return (
        <div className="notice">
            <div style={{display: "flex", justifyContent: "space-between", alignItems: "start", gap: "1rem"}}>
                <div>
                    <div style={{display: "flex", gap: ".5rem", alignItems: "start"}}>
                        <input
                            type="checkbox"
                            checked={data.completed}
                            onChange={e => onCompletedChange(e.target.checked)}
                        />
                        <b>{data.title}</b>
                    </div>
                    <span>{data.description}</span>
                </div>
                <button style={{background: "transparent", border: "none", padding: "0"}} onClick={onDelete}>❌</button>
            </div>
        </div>
    )
}



/**
 * Hauptkomponente der App
 * 
 * @component
 */
function App() {

    // Liste der Todos
    const {todos, setTodos} = useTodos();

    // Zustand für Sichtbarkeit des Dialogs
    const [showDialog, setShowDialog] = React.useState(false);

    // Anzahl aller Todos und abgeschlossener Todos
    const todosCount = todos.length;
    const pendingTodosCount = todos.reduce((sum, todo) => sum + todo.completed, 0);

    return (
        <>
            <main>
                {/* Meldung anzeigen wenn keine Todos existieren. Sonst Todos anzeigen */}
                {todosCount == 0 ?
                    <div className="notice" style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
                        Noch keine Aufgaben erstellt
                        <button
                            style={{margin: 0}}
                            onClick={() => 
                                setTodos([
                                    new Todo("🐞 Bug fixen", "Auf der Startseite gibt es ein Problem mit dem Styling."),
                                    new Todo("🛒 Einkaufen gehen", "Wir brauchen Mehl, Eier, Butter und Kirschen."),
                                    new Todo("👩‍💻 Todo App programmieren", "Es soll möglich sein Aufgaben zu erstellen, sie abzuschließen und sie zu löschen. Eine Aufgabe besteht aus einem Titel und einer Beschreibung. Um eine Aufgabe zu erstellen soll ein Dialog geöffnet werden. Außerdem soll die aktuelle Aufgabenliste persistent im Browser gespeichert bleiben.")
                                ])
                            }
                        >
                            Demo Aufgaben
                        </button>
                    </div>
                    :
                    <>
                        <div>{pendingTodosCount} / {todosCount} ✅</div>
                        {/* Todos rendern */}
                        {todos.map((todo, index) => (
                            <TodoItem
                                key={`todo-${index}`}
                                data={todo}
                                onCompletedChange={isCompleted => {
                                    setTodos(prev => {
                                        const clonedTodo = structuredClone(prev[index]);
                                        clonedTodo.completed = isCompleted;
                                        
                                        return prev.with(index, clonedTodo);
                                    })
                                }}
                                onDelete={() => {
                                    setTodos(prev => {
                                        const copy = [...prev];
                                        copy.splice(index, 1);
                                        return copy;
                                    })
                                }}
                            />
                        ))}
                    </>
                }
                <div style={{display: "flex", justifyContent: "space-between"}}>
                    <button onClick={() => setShowDialog(true)}>Aufgabe hinzufügen</button>
                    <button
                        disabled={todos.length == 0}
                        onClick={() => setTodos([])}
                    >
                        Alle löschen
                    </button>
                </div>
            </main>
            <TodoDialog
                isOpen={showDialog}
                onClose={() => setShowDialog(false)}
                onSubmit={todo => setTodos(prev => [...prev, todo])}
            />
        </>
    );
}



// React renderer starten und App Komponente rendern
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);