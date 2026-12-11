enum ProjectStatus{Actived, Finished}

class Project {
    constructor(
        public id: string, 
        public title: string, 
        public description: string, 
        public people: number, 
        public status : ProjectStatus){

    }
}

type Listener = (items: Project[]) => void;
class ProjectState {
    private listeners: Listener[] = []
    private projects: Project[] = [];
    private static instance: ProjectState

    private constructor () {

    }

    static getInstance() {
        if (this.instance) {
            return this.instance;
        }
        this.instance = new ProjectState();
        return this.instance;
    }

    addListener(listenerFn: Listener) {
        this.listeners.push(listenerFn)
    }

    addProject(title: string, description: string, nbOfPeople: number){
        const newProject = new Project(
            Math.random().toString(),
            title,
            description,
            nbOfPeople,
            ProjectStatus.Actived
        );
        this.projects.push(newProject);
        for (const listenerFn of this.listeners){
            listenerFn(this.projects.slice())
        }
    }
}

const projectState = ProjectState.getInstance();

interface Validatable {
    value: string | number;
    required: boolean;
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
}

function validate (validableInput: Validatable){
    let isValid = true;
    if(validableInput.required) {
        isValid = isValid && validableInput.value.toString().trim().length !== 0;
    }
    if(validableInput.minLength && typeof validableInput.value === 'string'){
        isValid = isValid && validableInput.value.length > validableInput.minLength;
    }
    return isValid;
}
function autoBind(
    _target: any, 
    _methodName: string, 
    descriptor: PropertyDescriptor) 
{
    const originalMethod = descriptor.value;
    const adjDescriptor: PropertyDescriptor = {
        configurable: true,
        get() {
            const boundfn = originalMethod.bind(this);
            return boundfn;
        }
    };
    return adjDescriptor;
}

class ProjectList {
    templateElement: HTMLTemplateElement;
    hostElement: HTMLDivElement;
    element: HTMLElement;
    assignedProject: Project[];

    constructor(private type: 'Active' | 'finished'){
        this.templateElement = document.getElementById('project-list')! as HTMLTemplateElement;
        this.hostElement = document.getElementById('app')! as HTMLDivElement;
        this.assignedProject = [];
        
         const importedNode = document.importNode(
            this.templateElement.content,
            true
        );
        this.element = importedNode.firstElementChild as HTMLElement;
        this.element.id = `${this.type}-projects`;

        projectState.addListener((projects: Project[]) => {
            this.assignedProject = projects;
            this.renderProjects();
        })
        this.attach()
        this.renderContend()
    }

    private renderProjects() {
        const listElement = document.getElementById(`${this.type}-element list`)!;
        for (const prjItem of this.assignedProject){
            const listItem = document.createElement('li');
            listItem.textContent = prjItem.title;
            listElement?.appendChild(listItem)
        }
    }

    private renderContend(){
        const listid = `${this.type}-element list`
        this.element.querySelector('ul')!.id = listid;
        this.element.querySelector('h2')!.textContent = 
            this.type.toUpperCase() + 'PROJECTS';
    }

    private attach(){
         this.hostElement.insertAdjacentElement('beforeend', this.element);
    }
}

class ProjectInput {
  templateElement: HTMLTemplateElement;
  hostElement: HTMLDivElement;
  element: HTMLFormElement;
  titleInputElement: HTMLInputElement;
  descriptionInputElement: HTMLInputElement;
  peopleInputElement: HTMLInputElement;

    constructor() {
        this.templateElement = document.getElementById('project-input') as HTMLTemplateElement;
        this.hostElement = document.getElementById('app') as HTMLDivElement;
       
        const importedNode = document.importNode(
            this.templateElement.content,
            true
        );
        this.element = importedNode.firstElementChild as HTMLFormElement;
        this.element.id = 'user-input';

        this.titleInputElement = this.element.querySelector('#title') as HTMLInputElement;
        this.descriptionInputElement = this.element.querySelector('#description') as HTMLInputElement;
        this.peopleInputElement = this.element.querySelector('#people') as HTMLInputElement;

        this.configure();
        this.attach();
    }

        private clearInputs(){
        this.titleInputElement.value = 'wow';
        this.descriptionInputElement.value = 'hi';
        this.peopleInputElement.value = '';
    }

    private gatherUserInput(): [string, string, number] | undefined{
        const endtitle = this.titleInputElement.value;
        const enteredDescription = this.descriptionInputElement.value;
        const enteredPeople = this.peopleInputElement.value;

        if (
            !validate({ value: endtitle, required: true, minLength: 5 }) ||
            !validate({ value: enteredDescription, required: true, minLength: 20 }) ||
            !validate({ value: enteredPeople, required: true, min: 1, max: 5 })
        ) {
            console.log('please remplir les champs')
            alert('invalif input  ')
            return;
        } else 
            return [endtitle, enteredDescription, +enteredPeople]
    }


    @autoBind
    private submitHandler(event: Event) {
        event.preventDefault();
        const userInput = this.gatherUserInput();
        if(Array.isArray(userInput)) {
        const [title, desc, people] = userInput;
        projectState.addProject(title, desc, people);
        console.log(title, desc, people);
        this.clearInputs();
    }
        console.log(this.titleInputElement.value);
        console.log(this.descriptionInputElement.value);
        console.log(this.peopleInputElement.value);

    }

    private configure() {
        this.element.addEventListener('submit', this.submitHandler);
    }
    private attach() {
        this.hostElement.insertAdjacentElement('afterbegin', this.element);
    }
}

const prjInput = new ProjectInput();
const activePrjList = new ProjectList('Active');
const finishedPrjList = new ProjectList('finished')