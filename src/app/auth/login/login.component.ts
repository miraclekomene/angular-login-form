// import { afterNextRender, Component, DestroyRef, inject, viewChild } from '@angular/core';
// import { FormsModule, NgForm } from '@angular/forms';
// import { debounceTime } from 'rxjs';

// @Component({
//   selector: 'app-login',
//   standalone: true,
//   imports: [FormsModule],//this will unlock this ngModel directive and some other form related features as well.
//   templateUrl: './login.component.html',
//   styleUrl: './login.component.css',
// })
// export class LoginComponent {
//   private form = viewChild.required<NgForm>('form');
//   private destroyRef = inject(DestroyRef)

//   constructor() {
//     afterNextRender(() => {
//       const savedForm = window.localStorage.getItem('saved-login-form');
//       if (savedForm) {
//         // this.form.form.setValue(JSON.parse(savedForm));
//         const loadedFormData = JSON.parse(savedForm);
//         const savedEmail = loadedFormData.email;
//         setTimeout(() => {
//           this.form().controls['email'].setValue(savedEmail)
//         }, 1);
//         // this.form().setValue(loadedFormData);
//         // this.form().setValue({
//         //   email: savedEmail,
//         //   password: '',
//         // });
//       }
//       // this.form()?.valueChanges;
//       // debounceTime takes a time in milliseconds
//       const subscription = this.form().valueChanges?.pipe(debounceTime(500)).subscribe({
//         // next: (value) => console.log(value)
//         // next: (value) => console.log(value.email)
//         // storing email to browser local storage
//         next: (value) => window.localStorage.setItem('saved-login-form', JSON.stringify({email: value.email}))
//       });

//       this.destroyRef.onDestroy(() => subscription?.unsubscribe());
//     })
//   }

//   onSubmit(formData: NgForm){
//     if (formData.form.valid) {
//       return;
//     }
//     const enteredEmail = formData.form.value.email;
//     const enteredPassword = formData.form.value.password;
//     console.log(formData.form);
//     console.log(enteredEmail,enteredPassword);

//     formData.form.reset();
    
//     // console.log(form);
//     // console.log(form.value);
//   }
// }



// REACTIVE FORM
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { debounceTime, of } from 'rxjs';

function mustContainQuestionMark(control: AbstractControl){
  if (control.value.includes('?')) {
    return null;
  }
  return { doesNotContainQuestionMark: true };
}

function emailIsUnique(control: AbstractControl){
  if(control.value !== 'test@example.com'){
    return of(null);//of produces an observable that instantly emits a value
  }
  return of({ notUnique: true });
}

let initialEmailValue = '';
const savedForm = window.localStorage.getItem('saved-login-form');

if (savedForm) {
  const loadedForm = JSON.parse(savedForm);
  initialEmailValue = loadedForm.email;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
// export class LoginComponent {
export class LoginComponent implements OnInit {
  private destroyRef = inject(DestroyRef)
  form = new FormGroup({
    // email: new FormControl(''),
    // password: new FormControl(''),
    // email: new FormControl('', {
    email: new FormControl(initialEmailValue, {
      validators: [Validators.required, Validators.email],//required email
      asyncValidators: [emailIsUnique] // this allows you to do things like send an HTTP request to a backend, check whether an email address already was registered there or not
      // asyncValidators: [(control) => ] // this allows you to do things like send an HTTP request to a backend, check whether an email address already was registered there or not
    }),
    
    password: new FormControl('', {
      validators: [Validators.required, Validators.minLength(6), mustContainQuestionMark],//required password and minimum length of 6 characters and wth custom validation "mustContainQuestionMark"
      // validators: [Validators.required, Validators.minLength(6), (control) => {
        // if (control.value === 'password') {
        //   return { invalidPassword: true };
        // }
      // }],//required password and minimum length of 6 characters
    }),
  });

  get emailIsInvalid(){
    return (
      this.form.controls.email.touched && 
      this.form.controls.email.dirty && 
      this.form.controls.email.invalid
    )
  }
 
  get passwordIsInvalid(){
    return (
      this.form.controls.password.touched &&
      this.form.controls.password.dirty &&
      this.form.controls.password.invalid
    )
  }

  ngOnInit() {
    // const savedForm = window.localStorage.getItem('saved-login-form');
    // if (savedForm) {
    //   const loadedForm = JSON.parse(savedForm);
    //   this.form.patchValue({
    //     email: loadedForm.email
    //   })
    //   // this.form.setValue(JSON.parse(savedForm));
    // }


    // I don't need to wait for the template to render for it to be initialized.
    // Instead it is initialized right from the start because I am initializing it in code.
    const subscription = this.form.valueChanges.pipe(debounceTime(500)).subscribe({
      next: value => {
        window.localStorage.setItem('saved-login-form', JSON.stringify({email: value.email}))
      }
    })

    this.destroyRef.onDestroy(() => subscription.unsubscribe());
  }

  onSubmit(){
    // this.form.value.email
    console.log(this.form);
    const enteredEmail = this.form.value.email;
    const enteredPassword = this.form.value.password;
    console.log(enteredEmail, enteredPassword);
  }
}