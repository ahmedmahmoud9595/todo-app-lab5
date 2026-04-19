import { Component, OnInit } from '@angular/core';
import { TodoService } from '../../services/todo.service';
import { Observable } from 'rxjs';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import Toastify from 'toastify-js';
import { Todo } from '../../models/todo.model';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-todo-list',
  standalone: false,
  templateUrl: './todo-list.component.html',
  styleUrl: './todo-list.component.css',
})
export class TodoListComponent implements OnInit {
  isAddingMode: boolean = false;
  taskForm: FormGroup;
  filteredTasks$: Observable<Todo[]>;
  expandedTodoId: number | null = null;

  constructor(
    private todoService: TodoService,
    private fb: FormBuilder,
    private route: ActivatedRoute,
    public router: Router,
  ) {
    this.filteredTasks$ = this.todoService.filteredTasks$;

    this.taskForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required]],
    });
  }

  ngOnInit() {
    this.route.url.subscribe((segments) => {
      const path = segments[0]?.path;

      if (path === 'completed') {
        this.todoService.setViewMode('completed');
      } else {
        this.todoService.setViewMode('all');
      }
    });
  }

  toggleMode() {
    this.isAddingMode = !this.isAddingMode;
    if (!this.isAddingMode) this.taskForm.reset();
  }

  submitTask() {
    if (this.taskForm.valid) {
      const { title, description } = this.taskForm.value;
      // console.log(this.taskForm.value);
      this.todoService.addTask(title, description);

      this.showToast('Task Added Successfully', '#00cd41', '#00abcd');

      this.toggleMode();
    }
  }

  onSearch(event: any) {
    this.todoService.updateSearchTerm(event.target.value);
  }

  deleteTaskFromList(id: any) {
    this.todoService.deleteTask(id);

    this.showToast('Task Deleted', '#ff7328', '#ff3d7e');
  }

  private showToast(message: string, color1: string, color2: string) {
    Toastify({
      text: message,
      duration: 1000,
      gravity: 'top',
      position: 'right',
      stopOnFocus: true,
      offset: {
        x: 20,
        y: 65,
      },
      style: {
        background: `linear-gradient(to right, ${color1}, ${color2})`,
        borderRadius: '10px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
      },
    }).showToast();
  }

  toggleDescription(id: number) {
    this.expandedTodoId = this.expandedTodoId === id ? null : id;
  }
}
