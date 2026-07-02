package api

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"calculator/internal/calc"
)

func newTestServer() http.Handler {
	calculator := calc.NewCalculator(calc.DefaultRegistry())
	return NewRouter(NewHandler(calculator))
}

func TestCalculate_Success(t *testing.T) {
	srv := newTestServer()

	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/api/v1/calculate",
		strings.NewReader(`{"operation":"divide","operands":[10,4]}`))
	srv.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200; body=%s", rec.Code, rec.Body.String())
	}
	var got CalculationResult
	if err := json.Unmarshal(rec.Body.Bytes(), &got); err != nil {
		t.Fatalf("decode: %v", err)
	}
	if got.Result != 2.5 {
		t.Fatalf("result = %v, want 2.5", got.Result)
	}
}

func TestCalculate_ErrorMapping(t *testing.T) {
	srv := newTestServer()

	cases := []struct {
		name       string
		body       string
		wantStatus int
		wantCode   string
	}{
		{"divide by zero", `{"operation":"divide","operands":[1,0]}`, 400, calc.CodeDivideByZero},
		{"negative sqrt", `{"operation":"sqrt","operands":[-4]}`, 400, calc.CodeNegativeSqrt},
		{"unknown operation", `{"operation":"modulo","operands":[1,2]}`, 400, calc.CodeUnknownOperation},
		{"bad arity", `{"operation":"add","operands":[1]}`, 400, calc.CodeInvalidArity},
		{"empty operation", `{"operation":"","operands":[1,2]}`, 400, codeInvalidOperation},
		{"malformed json", `{"operation":`, 400, codeInvalidJSON},
		{"non-numeric operand", `{"operation":"add","operands":["x",2]}`, 400, codeInvalidJSON},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			rec := httptest.NewRecorder()
			req := httptest.NewRequest(http.MethodPost, "/api/v1/calculate", strings.NewReader(tc.body))
			srv.ServeHTTP(rec, req)

			if rec.Code != tc.wantStatus {
				t.Fatalf("status = %d, want %d; body=%s", rec.Code, tc.wantStatus, rec.Body.String())
			}
			var env apiError
			if err := json.Unmarshal(rec.Body.Bytes(), &env); err != nil {
				t.Fatalf("decode error envelope: %v", err)
			}
			if env.Error.Code != tc.wantCode {
				t.Fatalf("code = %q, want %q", env.Error.Code, tc.wantCode)
			}
		})
	}
}

func TestCalculate_MethodNotAllowed(t *testing.T) {
	srv := newTestServer()
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/api/v1/calculate", nil)
	srv.ServeHTTP(rec, req)
	if rec.Code != http.StatusMethodNotAllowed {
		t.Fatalf("status = %d, want 405", rec.Code)
	}
}

func TestHealth(t *testing.T) {
	srv := newTestServer()
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/api/v1/health", nil)
	srv.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200", rec.Code)
	}
	var body struct {
		Status     string   `json:"status"`
		Operations []string `json:"operations"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("decode: %v", err)
	}
	if body.Status != "ok" || len(body.Operations) != 7 {
		t.Fatalf("unexpected health body: %+v", body)
	}
}

func TestCORSPreflight(t *testing.T) {
	srv := newTestServer()
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodOptions, "/api/v1/calculate", nil)
	srv.ServeHTTP(rec, req)
	if rec.Code != http.StatusNoContent {
		t.Fatalf("status = %d, want 204", rec.Code)
	}
	if rec.Header().Get("Access-Control-Allow-Origin") != "*" {
		t.Fatalf("missing CORS header")
	}
}
