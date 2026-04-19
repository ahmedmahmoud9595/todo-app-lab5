import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Todo } from '../../../models/todo.model';
import { TodoService } from '../../../services/todo.service';

@Component({
  selector: 'app-todo-list-item',
  standalone: false,
  templateUrl: './todo-list-item.component.html',
  styleUrl: './todo-list-item.component.css',
})
export class TodoListItemComponent {
  constructor(private todoService: TodoService) {}

  @Input() taskName!: Todo;
  @Input() isExpanded!: boolean;
  @Input() itemIndex: number = 0;

  @Output() deleteRequested = new EventEmitter<number>();
  onDeleteClick() {
    this.deleteRequested.emit(this.itemIndex);
  }
  // expand description
  @Output() toggle = new EventEmitter<void>();

  onToggleComplete(task: any) {
    this.todoService.toggleComplete(task);
  }
}
