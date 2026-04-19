import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, map, combineLatest, debounceTime, distinctUntilChanged } from 'rxjs';
import { Todo } from '../models/todo.model';

@Injectable({
  providedIn: 'root',
})
export class TodoService {
  private apiUrl = 'http://localhost:3000/todos';

  private tasksSubject = new BehaviorSubject<Todo[]>([]);
  private searchTermSubject = new BehaviorSubject<string>('');

  private viewModeSubject = new BehaviorSubject<'all' | 'completed'>('all');

  filteredTasks$ = combineLatest([
    this.tasksSubject.asObservable(),
    this.searchTermSubject.asObservable().pipe(debounceTime(0), distinctUntilChanged()),
    this.viewModeSubject.asObservable(),
  ]).pipe(
    map(([tasks, term, viewMode]) => {
      let filtered = tasks;

      if (term) {
        filtered = filtered.filter(
          (t) =>
            t.title.toLowerCase().includes(term.toLowerCase()) ||
            (t.description && t.description.toLowerCase().includes(term.toLowerCase())),
        );
      }

      if (viewMode === 'completed') {
        filtered = filtered.filter((t) => t.completed);
      } else {
        filtered = filtered.filter((t) => !t.completed);
      }

      return filtered;
    }),
  );

  constructor(private http: HttpClient) {
    this.fetchTasks();
  }

  fetchTasks() {
    this.http.get<Todo[]>(this.apiUrl).subscribe((data) => this.tasksSubject.next(data));
  }

  setViewMode(mode: 'all' | 'completed') {
    this.viewModeSubject.next(mode);
  }

  addTask(title: string, description: string) {
    const newTask = {
      title,
      description,
      completed: false,
      createdAt: new Date(),
    };

    this.http.post<Todo>(this.apiUrl, newTask).subscribe((savedTask) => {
      this.tasksSubject.next([savedTask, ...this.tasksSubject.value]);
    });
  }

  deleteTask(id: any) {
    this.http.delete(`${this.apiUrl}/${id}`).subscribe(() => {
      const updated = this.tasksSubject.value.filter((t) => t.id !== id);
      this.tasksSubject.next(updated);
    });
  }
  updateSearchTerm(term: string) {
    this.searchTermSubject.next(term);
  }

  toggleComplete(task: Todo) {
    const updatedTask = {
      ...task,
      completed: !task.completed,
    };

    this.http.put<Todo>(`${this.apiUrl}/${task.id}`, updatedTask).subscribe((res) => {
      const updatedList = this.tasksSubject.value.map((t) => (t.id === task.id ? res : t));

      this.tasksSubject.next(updatedList);
    });
  }
}
