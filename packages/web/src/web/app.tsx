import { Route, Switch, Redirect } from "wouter";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import { ProtectedRoute } from "./components/protected-route";
import { Layout } from "./components/layout";
import { SignInPage } from "./pages/sign-in";
import { SignUpPage } from "./pages/sign-up";
import { DashboardPage } from "./pages/dashboard";
import { DoctorsPage } from "./pages/doctors";
import { PatientsPage } from "./pages/patients";
import { PatientProfilePage } from "./pages/patient-profile";
import { DiagnosesPage } from "./pages/diagnoses";
import { AdminUsersPage } from "./pages/admin-users";

function App() {
  return (
    <Provider>
      <Switch>
        <Route path="/sign-in" component={SignInPage} />
        <Route path="/sign-up" component={SignUpPage} />

        <Route path="/dashboard">
          <ProtectedRoute>
            <Layout><DashboardPage /></Layout>
          </ProtectedRoute>
        </Route>

        <Route path="/doctors">
          <ProtectedRoute allowedRoles={["admin", "receptionist"]}>
            <Layout><DoctorsPage /></Layout>
          </ProtectedRoute>
        </Route>

        <Route path="/patients/:id">
          {(params) => (
            <ProtectedRoute>
              <Layout><PatientProfilePage /></Layout>
            </ProtectedRoute>
          )}
        </Route>

        <Route path="/patients">
          <ProtectedRoute>
            <Layout><PatientsPage /></Layout>
          </ProtectedRoute>
        </Route>

        <Route path="/diagnoses">
          <ProtectedRoute allowedRoles={["admin", "clinician"]}>
            <Layout><DiagnosesPage /></Layout>
          </ProtectedRoute>
        </Route>

        <Route path="/admin/users">
          <ProtectedRoute allowedRoles={["admin"]}>
            <Layout><AdminUsersPage /></Layout>
          </ProtectedRoute>
        </Route>

        <Route path="/">
          <Redirect to="/dashboard" />
        </Route>
      </Switch>

      {import.meta.env.DEV && <AgentFeedback />}
      {<RunableBadge />}
    </Provider>
  );
}

export default App;
